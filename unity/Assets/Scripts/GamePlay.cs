using System.Collections.Generic;
using UnityEngine;

namespace Firtuzam
{
    public partial class Game
    {
        Vector3 RandomSpot(float minY, float maxY, float minDist)
        {
            Vector3 sp = shark.transform.position;
            for (int tries = 0; tries < 40; tries++)
            {
                Vector3 p = new Vector3(
                    Random.Range(-Cfg.ArenaXZ + 1.5f, Cfg.ArenaXZ - 1.5f),
                    Random.Range(minY, maxY),
                    Random.Range(-Cfg.ArenaXZ + 1.5f, Cfg.ArenaXZ - 1.5f));
                if ((p - sp).sqrMagnitude >= minDist * minDist) return p;
            }
            return new Vector3(-Cfg.ArenaXZ + 3f, (minY + maxY) * 0.5f, -Cfg.ArenaXZ + 3f);
        }

        void SpawnFish(bool golden)
        {
            Vector3 p = RandomSpot(3.4f, 13.2f, 7f);
            Color c = golden ? new Color(1f, 0.8f, 0.3f) : FishColors[Random.Range(0, FishColors.Length)];
            fishes.Add(new Fish(world, p, golden, c));
        }

        void SpawnCrab()
        {
            Vector3 p = RandomSpot(0f, 0f, 8f);
            p.y = 0.02f;
            p.x = Mathf.Clamp(p.x, -20f, 20f);
            p.z = Mathf.Clamp(p.z, -24f, 24f);
            crabs.Add(new Crab(world, p));
        }

        void SpawnHazard()
        {
            Vector3 p = RandomSpot(3.4f, 12.4f, 11f);
            for (int i = 0; i < mines.Count; i++)
            {
                if ((mines[i].t.position - p).sqrMagnitude < 20f) { p = RandomSpot(3.4f, 12.4f, 11f); i = -1; }
            }
            for (int i = 0; i < jellies.Count; i++)
            {
                if ((jellies[i].t.position - p).sqrMagnitude < 20f) { p = RandomSpot(3.4f, 12.4f, 11f); i = -1; }
            }
            if (Random.value < 0.5f) mines.Add(new Mine(world, p));
            else jellies.Add(new Jelly(world, p, Random.value < 0.5f));
        }

        void UpdateEntities(float dt, float time)
        {
            Vector3 sp = shark.transform.position;
            for (int i = 0; i < fishes.Count; i++) fishes[i].UpdateFish(dt, time, sp);
            for (int i = 0; i < crabs.Count; i++) crabs[i].UpdateCrab(dt, time);
            for (int i = 0; i < mines.Count; i++) mines[i].UpdateMine(dt, time);
            for (int i = 0; i < jellies.Count; i++) jellies[i].UpdateJelly(dt, time);
        }

        void UpdatePlay(float dt, float time)
        {
            UpdateEntities(dt, time);
            elapsed += dt;
            meal -= dt;
            if (comboTimer > 0f)
            {
                comboTimer -= dt;
                if (comboTimer <= 0f) combo = 0;
            }

            Vector3 sp = shark.transform.position;

            for (int i = fishes.Count - 1; i >= 0; i--)
            {
                Fish f = fishes[i];
                float rr = 1.0f + f.radius;
                if ((f.t.position - sp).sqrMagnitude < rr * rr) EatFish(i);
            }
            for (int i = crabs.Count - 1; i >= 0; i--)
            {
                Crab c = crabs[i];
                Vector3 cp = c.t.position + new Vector3(0f, 0.38f, 0f);
                if ((cp - sp).sqrMagnitude < 1.15f * 1.15f)
                {
                    crabs.RemoveAt(i);
                    Destroy(c.t.gameObject);
                    Gain(Cfg.CrabPoints, false, cp, new Color(1f, 0.62f, 0.32f));
                }
            }

            if (!shark.Invulnerable)
            {
                for (int i = mines.Count - 1; i >= 0; i--)
                {
                    float rr = 0.95f + mines[i].radius;
                    if ((mines[i].t.position - sp).sqrMagnitude < rr * rr)
                    {
                        Vector3 hp = (mines[i].t.position + sp) * 0.5f;
                        Destroy(mines[i].t.gameObject);
                        mines.RemoveAt(i);
                        HitHazard(hp);
                        break;
                    }
                }
            }
            if (!shark.Invulnerable)
            {
                for (int i = jellies.Count - 1; i >= 0; i--)
                {
                    float rr = 0.95f + jellies[i].radius;
                    if ((jellies[i].t.position + new Vector3(0f, 0.2f, 0f) - sp).sqrMagnitude < rr * rr)
                    {
                        Vector3 hp = (jellies[i].t.position + sp) * 0.5f;
                        Destroy(jellies[i].t.gameObject);
                        jellies.RemoveAt(i);
                        HitHazard(hp);
                        break;
                    }
                }
            }

            if (phase != Phase.Play) return;

            if (meal <= 0f)
            {
                meal = 0f;
                GameOver("KELAPARAN");
                return;
            }

            Refill(dt);
        }

        void EatFish(int i)
        {
            Fish f = fishes[i];
            Vector3 p = f.t.position;
            bool golden = f.golden;
            Color c = f.color;
            fishes.RemoveAt(i);
            Destroy(f.t.gameObject);
            Gain(golden ? Cfg.GoldenPoints : Cfg.FishPoints, golden, p, c);
        }

        void Gain(int basePoints, bool golden, Vector3 pos, Color color)
        {
            combo = Mathf.Clamp(combo + 1, 1, Cfg.MaxCombo);
            comboTimer = Cfg.ComboWindow;
            int pts = basePoints * combo;
            score += pts;
            meal = Cfg.MealTime;

            shark.Chomp();
            sfx.PlayChomp(combo);
            if (combo >= 2) sfx.PlayPing();
            fx.Burst(pos, color, golden ? 24 : 12, golden ? 6.5f : 4.2f, golden ? 0.85f : 0.55f, 0.7f);
            if (golden) fx.Burst(pos, Color.white, 8, 3f, 0.6f, 0.5f);
            hud.AddFloater(pos, "+" + pts, golden ? new Color(1f, 0.86f, 0.35f) : new Color(0.8f, 0.97f, 1f), combo > 1 ? "x" + combo : "");
        }

        void HitHazard(Vector3 pos)
        {
            lives--;
            combo = 0;
            comboTimer = 0f;
            shark.Hurt();
            camShake = 0.75f;
            sfx.PlayHurt();
            fx.Burst(pos, new Color(1f, 0.35f, 0.2f), 26, 7f, 0.95f, 0.8f);
            fx.Burst(pos, new Color(1f, 0.85f, 0.4f), 10, 4f, 0.7f, 0.6f);
            if (lives <= 0)
            {
                lives = 0;
                GameOver("NYAWA HABIS");
            }
        }

        void Refill(float dt)
        {
            int plain = 0;
            bool hasGolden = false;
            for (int i = 0; i < fishes.Count; i++)
            {
                if (fishes[i].golden) hasGolden = true;
                else plain++;
            }
            if (plain < Cfg.TargetFish) SpawnFish(false);
            if (crabs.Count < Cfg.TargetCrabs) SpawnCrab();

            int hazardTarget = Cfg.HazardsStart + Mathf.Min(6, Mathf.FloorToInt(elapsed / 15f));
            if (mines.Count + jellies.Count < hazardTarget) SpawnHazard();

            goldenTimer -= dt;
            if (!hasGolden && goldenTimer <= 0f)
            {
                SpawnFish(true);
                goldenTimer = Random.Range(11f, 19f);
            }
        }
    }
}
