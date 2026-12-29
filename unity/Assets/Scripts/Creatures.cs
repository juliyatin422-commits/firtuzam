using UnityEngine;

namespace Firtuzam
{
    /// Small glowing fish (or golden fish) that swims around and flees the shark.
    public class Fish
    {
        public Transform t;
        public Transform tail;
        public Vector3 dir;
        public float speed;
        public float phase;
        public bool golden;
        public float radius;
        public int points;
        public Color color;

        public Fish(Transform parent, Vector3 pos, bool golden, Color color)
        {
            this.golden = golden;
            this.color = color;
            radius = golden ? 0.62f : 0.45f;
            points = golden ? Cfg.GoldenPoints : Cfg.FishPoints;
            float sc = golden ? 1.5f : Random.Range(0.85f, 1.2f);
            t = Art.Empty(parent, pos, golden ? "GoldenFish" : "Fish").transform;
            t.localScale = Vector3.one * sc;

            Material bodyMat = Art.Glow(color, golden ? 1.15f : 0.7f);
            bodyMat.SetFloat("_Metallic", golden ? 0.75f : 0.2f);
            bodyMat.SetFloat("_Glossiness", golden ? 0.9f : 0.55f);
            Material finMat = Art.Glow(new Color(color.r * 0.85f, color.g * 0.85f, color.b * 0.85f, 1f), golden ? 0.9f : 0.55f);
            Material dark = Art.Mat(new Color(0.03f, 0.05f, 0.08f), 0.2f, 0.6f);

            Art.Prim(PrimitiveType.Sphere, t, Vector3.zero, new Vector3(0.36f, 0.52f, 0.98f), bodyMat, "Body");
            Art.MeshObj(Art.Fin(new Vector2[] { new Vector2(0.26f, 0.2f), new Vector2(0.26f, -0.2f), new Vector2(0.58f, -0.05f) }, 0.045f), finMat, t, Vector3.zero, "TopFin");

            tail = Art.Empty(t, new Vector3(0f, 0f, -0.47f), "Tail").transform;
            Art.MeshObj(Art.Fin(new Vector2[] { new Vector2(0.24f, 0f), new Vector2(-0.24f, 0f), new Vector2(0f, -0.42f) }, 0.05f), finMat, tail, Vector3.zero, "TailFin");

            for (int s = -1; s <= 1; s += 2)
            {
                Art.Prim(PrimitiveType.Sphere, t, new Vector3(s * 0.13f, 0.07f, 0.3f), new Vector3(0.09f, 0.09f, 0.09f), dark, "Eye");
            }

            if (golden)
            {
                Light l = t.gameObject.AddComponent<Light>();
                l.type = LightType.Point;
                l.color = new Color(1f, 0.84f, 0.4f);
                l.range = 6.5f;
                l.intensity = 2.4f;
                l.shadows = LightShadows.None;
            }

            phase = Random.Range(0f, 20f);
            speed = golden ? 7.4f : Random.Range(4.2f, 6.2f);
            dir = new Vector3(Random.Range(-1f, 1f), Random.Range(-0.22f, 0.22f), Random.Range(-1f, 1f));
            if (dir.sqrMagnitude < 0.05f) dir = Vector3.forward;
            dir.Normalize();
            t.rotation = Quaternion.LookRotation(dir);
        }

        public void UpdateFish(float dt, float time, Vector3 sharkPos)
        {
            Vector3 p = t.position;
            Vector3 d = dir;
            d += new Vector3(Mathf.Sin(time * 0.9f + phase), Mathf.Sin(time * 1.3f + phase * 2f) * 0.55f, Mathf.Cos(time * 0.8f + phase)) * (0.35f * dt);
            Vector3 away = p - sharkPos;
            float dist = away.magnitude;
            if (dist < 6f) d += away / Mathf.Max(0.001f, dist) * ((6f - dist) / 6f) * 3.4f * dt;
            if (p.x > Cfg.ArenaXZ - 2f) d.x -= 2.5f * dt;
            if (p.x < -Cfg.ArenaXZ + 2f) d.x += 2.5f * dt;
            if (p.z > Cfg.ArenaXZ - 2f) d.z -= 2.5f * dt;
            if (p.z < -Cfg.ArenaXZ + 2f) d.z += 2.5f * dt;
            if (p.y > 13.2f) d.y -= 1.8f * dt;
            if (p.y < 2.8f) d.y += 1.8f * dt;
            d = d.normalized;
            dir = d;

            p += d * speed * dt;
            p.y = Mathf.Clamp(p.y, 2.2f, 13.8f);
            p.x = Mathf.Clamp(p.x, -Cfg.ArenaXZ + 0.6f, Cfg.ArenaXZ - 0.6f);
            p.z = Mathf.Clamp(p.z, -Cfg.ArenaXZ + 0.6f, Cfg.ArenaXZ - 0.6f);
            t.position = p;
            t.rotation = Quaternion.Slerp(t.rotation, Quaternion.LookRotation(d), 1f - Mathf.Exp(-4f * dt));
            if (tail != null) tail.localRotation = Quaternion.Euler(0f, Mathf.Sin(time * 12f + phase) * 0.6f, 0f);
        }
    }

    /// Armoured crab that walks sideways on the seabed.
    public class Crab
    {
        public Transform t;
        public float dirX;
        public float phase;
        public float speed;
        float fixedZ;
        Transform clawL;
        Transform clawR;
        Transform[] legs;
        Quaternion[] legBaseRotations;

        public Crab(Transform parent, Vector3 pos)
        {
            speed = Random.Range(2.2f, 3.4f);
            dirX = Random.value < 0.5f ? -1f : 1f;
            phase = Random.Range(0f, 20f);
            fixedZ = pos.z;
            t = Art.Empty(parent, new Vector3(pos.x, 0.02f, pos.z), "Crab").transform;

            Material shell = Art.Mat(new Color(0.95f, 0.36f, 0.18f), 0.15f, 0.48f);
            Material shellHi = Art.Mat(new Color(1f, 0.58f, 0.32f), 0.1f, 0.55f);
            Material white = Art.Mat(new Color(0.95f, 0.96f, 0.95f), 0f, 0.6f);
            Material dark = Art.Mat(new Color(0.03f, 0.04f, 0.06f), 0f, 0.6f);

            Art.Prim(PrimitiveType.Sphere, t, new Vector3(0f, 0.36f, 0f), new Vector3(0.88f, 0.52f, 0.68f), shell, "Body");
            Art.Prim(PrimitiveType.Sphere, t, new Vector3(0f, 0.52f, 0f), new Vector3(0.62f, 0.26f, 0.46f), shellHi, "ShellTop");

            for (int s = -1; s <= 1; s += 2)
            {
                Art.Prim(PrimitiveType.Cylinder, t, new Vector3(s * 0.17f, 0.6f, 0.2f), new Vector3(0.06f, 0.11f, 0.06f), shell, "Stalk");
                Art.Prim(PrimitiveType.Sphere, t, new Vector3(s * 0.17f, 0.73f, 0.22f), new Vector3(0.15f, 0.15f, 0.15f), white, "Eyeball");
                Art.Prim(PrimitiveType.Sphere, t, new Vector3(s * 0.17f, 0.74f, 0.285f), new Vector3(0.075f, 0.075f, 0.075f), dark, "Pupil");
            }

            GameObject cl = Art.Empty(t, new Vector3(-0.52f, 0.38f, 0.34f), "ClawL");
            GameObject cr = Art.Empty(t, new Vector3(0.52f, 0.38f, 0.34f), "ClawR");
            clawL = cl.transform;
            clawR = cr.transform;
            for (int c = 0; c < 2; c++)
            {
                Transform ct = c == 0 ? clawL : clawR;
                Art.Prim(PrimitiveType.Sphere, ct, Vector3.zero, new Vector3(0.32f, 0.24f, 0.38f), shell, "Claw");
                Art.Prim(PrimitiveType.Cube, ct, new Vector3(0f, 0.07f, 0.3f), new Vector3(0.16f, 0.09f, 0.3f), shellHi, "PincerTop");
                Art.Prim(PrimitiveType.Cube, ct, new Vector3(0f, -0.06f, 0.3f), new Vector3(0.14f, 0.08f, 0.26f), shell, "PincerBottom");
            }

            legs = new Transform[6];
            legBaseRotations = new Quaternion[6];
            int li = 0;
            for (int s = -1; s <= 1; s += 2)
            {
                for (int k = 0; k < 3; k++)
                {
                    GameObject leg = Art.Empty(t, new Vector3(s * 0.46f, 0.2f, -0.22f + k * 0.22f), "Leg");
                    leg.transform.localRotation = Quaternion.Euler(0f, s * (-12f + k * 12f), s * 32f);
                    Art.Prim(PrimitiveType.Cube, leg.transform, new Vector3(s * 0.26f, -0.08f, 0f), new Vector3(0.55f, 0.08f, 0.08f), shell, "LegMesh");
                    legs[li] = leg.transform;
                    legBaseRotations[li] = leg.transform.localRotation;
                    li++;
                }
            }
        }

        public void UpdateCrab(float dt, float time)
        {
            Vector3 p = t.position;
            p.x += dirX * speed * dt;
            if (p.x > 20f) { p.x = 20f; dirX = -1f; }
            if (p.x < -20f) { p.x = -20f; dirX = 1f; }
            p.z = fixedZ;
            p.y = 0.02f + Mathf.Abs(Mathf.Sin(time * 7f + phase)) * 0.03f;
            t.position = p;

            if (clawL != null) clawL.localRotation = Quaternion.Euler(Mathf.Sin(time * 6f + phase) * 8f, 0f, Mathf.Sin(time * 3.2f + phase) * 14f);
            if (clawR != null) clawR.localRotation = Quaternion.Euler(Mathf.Sin(time * 6f + phase + 1.7f) * 8f, 0f, -Mathf.Sin(time * 3.2f + phase + 1.7f) * 14f);
            for (int i = 0; i < legs.Length; i++)
            {
                if (legs[i] != null) legs[i].localRotation = legBaseRotations[i] * Quaternion.Euler(Mathf.Sin(time * 11f + phase + i * 1.05f) * 14f, 0f, 0f);
            }
        }
    }
}
