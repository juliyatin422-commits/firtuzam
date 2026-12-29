using System.Collections.Generic;
using UnityEngine;

namespace Firtuzam
{
    /// Builds and animates the underwater world: seabed, rocks, corals, kelp, bubbles.
    public class Ocean
    {
        class Kelp
        {
            public Transform t;
            public float phase;
            public float amp;
        }

        class Bubble
        {
            public Transform t;
            public float speed;
            public float phase;
            public float baseScale;
        }

        readonly List<Kelp> kelps = new List<Kelp>();
        readonly List<Bubble> bubbles = new List<Bubble>();
        readonly List<Bubble> motes = new List<Bubble>();
        Light sun;
        float sunBase = 1.15f;

        static float R(System.Random rng, float a, float b)
        {
            return a + (float)rng.NextDouble() * (b - a);
        }

        public void Build(Transform root, Light sunLight)
        {
            sun = sunLight;
            System.Random rng = new System.Random(20260714);

            Transform tRoot = Art.Empty(root, Vector3.zero, "Terrain").transform;
            Transform kRoot = Art.Empty(root, Vector3.zero, "Kelp").transform;
            Transform bRoot = Art.Empty(root, Vector3.zero, "Bubbles").transform;

            Material sand = Art.Mat(new Color(0.76f, 0.68f, 0.5f), 0.02f, 0.16f);
            Material sandDark = Art.Mat(new Color(0.62f, 0.56f, 0.42f), 0.02f, 0.14f);
            Material rock = Art.Mat(new Color(0.22f, 0.29f, 0.36f), 0.1f, 0.28f);
            Material rockFar = Art.Mat(new Color(0.15f, 0.22f, 0.3f), 0.05f, 0.2f);

            // Seabed
            Art.Prim(PrimitiveType.Plane, tRoot, Vector3.zero, new Vector3(16f, 1f, 16f), sand, "Seabed");

            // Sand patches for variation
            for (int i = 0; i < 14; i++)
            {
                float x = R(rng, -38f, 38f);
                float z = R(rng, -38f, 38f);
                float rx = R(rng, 3.5f, 8f);
                float rz = R(rng, 3.5f, 8f);
                Art.Prim(PrimitiveType.Sphere, tRoot, new Vector3(x, -0.03f, z), new Vector3(rx, 0.14f, rz), sandDark, "SandPatch");
            }

            // Rocks
            for (int i = 0; i < 16; i++)
            {
                float x = R(rng, -32f, 32f);
                float z = R(rng, -32f, 32f);
                if (Mathf.Abs(x) < 3.5f && Mathf.Abs(z) < 5f) x += 8f;
                float sx = R(rng, 1.5f, 4.4f);
                float sy = R(rng, 0.9f, 2.8f);
                float sz = R(rng, 1.5f, 4.4f);
                GameObject r = Art.Prim(PrimitiveType.Sphere, tRoot, new Vector3(x, sy * 0.28f, z), new Vector3(sx, sy, sz), rock, "Rock");
                r.transform.localRotation = Quaternion.Euler(R(rng, -12f, 12f), R(rng, 0f, 360f), R(rng, -12f, 12f));
            }

            // Perimeter spires that mark the edge of the arena
            for (int i = 0; i < 26; i++)
            {
                float a = Mathf.PI * 2f * i / 26f + R(rng, -0.08f, 0.08f);
                float rad = R(rng, 32f, 38f);
                float h = R(rng, 6f, 18f);
                float w = R(rng, 2.4f, 4.6f);
                Vector3 p = new Vector3(Mathf.Cos(a) * rad, h * 0.3f, Mathf.Sin(a) * rad);
                GameObject s = Art.Prim(PrimitiveType.Sphere, tRoot, p, new Vector3(w, h, w), rockFar, "Spire");
                s.transform.localRotation = Quaternion.Euler(R(rng, -6f, 6f), R(rng, 0f, 180f), R(rng, -6f, 6f));
            }

            // Corals
            Color[] coralColors =
            {
                new Color(1f, 0.45f, 0.62f),
                new Color(1f, 0.52f, 0.26f),
                new Color(0.66f, 0.46f, 1f),
                new Color(0.22f, 0.82f, 0.8f),
                new Color(0.98f, 0.8f, 0.34f),
            };
            Material[] coralMats = new Material[coralColors.Length];
            for (int i = 0; i < coralColors.Length; i++) coralMats[i] = Art.Glow(coralColors[i], 0.32f);

            for (int c = 0; c < 26; c++)
            {
                float a = R(rng, 0f, Mathf.PI * 2f);
                float rad = R(rng, 5f, 30f);
                float cx = Mathf.Cos(a) * rad;
                float cz = Mathf.Sin(a) * rad;
                Material m = coralMats[rng.Next(coralMats.Length)];
                int n = 2 + rng.Next(4);
                for (int k = 0; k < n; k++)
                {
                    float rr = R(rng, 0.16f, 0.42f);
                    float hh = R(rng, 0.7f, 2.6f);
                    Vector3 p = new Vector3(cx + R(rng, -0.9f, 0.9f), 0f, cz + R(rng, -0.9f, 0.9f));
                    GameObject cone = Art.MeshObj(Art.Cone(rr, hh, 10), m, tRoot, p, "Coral");
                    cone.transform.localRotation = Quaternion.Euler(R(rng, -10f, 10f), R(rng, 0f, 360f), R(rng, -10f, 10f));
                }
            }

            // Kelp
            Material[] kelpMats =
            {
                Art.Mat(new Color(0.14f, 0.5f, 0.3f), 0.04f, 0.3f),
                Art.Mat(new Color(0.2f, 0.62f, 0.36f), 0.04f, 0.32f),
                Art.Mat(new Color(0.1f, 0.42f, 0.34f), 0.04f, 0.28f),
            };
            for (int c = 0; c < 34; c++)
            {
                float a = R(rng, 0f, Mathf.PI * 2f);
                float rad = R(rng, 6f, 30f);
                float cx = Mathf.Cos(a) * rad;
                float cz = Mathf.Sin(a) * rad;
                Material m = kelpMats[rng.Next(kelpMats.Length)];
                int strands = 1 + rng.Next(3);
                for (int k = 0; k < strands; k++)
                {
                    float h = R(rng, 3f, 7.5f);
                    Vector3 p = new Vector3(cx + R(rng, -0.6f, 0.6f), 0f, cz + R(rng, -0.6f, 0.6f));
                    GameObject pivot = Art.Empty(kRoot, p, "Kelp");
                    Art.Prim(PrimitiveType.Cylinder, pivot.transform, new Vector3(0f, h * 0.5f, 0f), new Vector3(0.13f, h * 0.5f, 0.13f), m, "Strand");
                    Kelp kp = new Kelp();
                    kp.t = pivot.transform;
                    kp.phase = R(rng, 0f, 6.28f);
                    kp.amp = R(rng, 5f, 11f);
                    kelps.Add(kp);
                }
            }

            // Rising bubbles
            Material bubbleMat = Art.Glass(new Color(0.78f, 0.96f, 1f), 0.3f);
            for (int i = 0; i < 36; i++)
            {
                float sc = R(rng, 0.1f, 0.28f);
                Vector3 p = new Vector3(R(rng, -26f, 26f), R(rng, 0.4f, 15f), R(rng, -26f, 26f));
                GameObject b = Art.Prim(PrimitiveType.Sphere, bRoot, p, Vector3.one * sc, bubbleMat, "Bubble");
                Bubble bb = new Bubble();
                bb.t = b.transform;
                bb.speed = R(rng, 0.5f, 1.7f);
                bb.phase = R(rng, 0f, 6.28f);
                bb.baseScale = sc;
                bubbles.Add(bb);
            }

            // Tiny drifting plankton motes for depth
            Material moteMat = Art.Mat(new Color(0.62f, 0.9f, 0.96f), 0f, 0.2f);
            moteMat.EnableKeyword("_EMISSION");
            moteMat.SetColor("_EmissionColor", new Color(0.45f, 0.85f, 0.95f) * 0.55f);
            for (int i = 0; i < 44; i++)
            {
                float sc = R(rng, 0.05f, 0.11f);
                Vector3 p = new Vector3(R(rng, -26f, 26f), R(rng, 1.2f, 14.5f), R(rng, -26f, 26f));
                GameObject b = Art.Prim(PrimitiveType.Sphere, bRoot, p, Vector3.one * sc, moteMat, "Mote");
                Bubble bb = new Bubble();
                bb.t = b.transform;
                bb.speed = 0f;
                bb.phase = R(rng, 0f, 6.28f);
                bb.baseScale = sc;
                motes.Add(bb);
            }
        }

        public void UpdateAmbient(float dt, float time)
        {
            for (int i = 0; i < kelps.Count; i++)
            {
                Kelp k = kelps[i];
                if (k.t == null) continue;
                float rx = Mathf.Sin(time * 1.0f + k.phase) * k.amp;
                float rz = Mathf.Cos(time * 0.8f + k.phase * 1.4f) * k.amp;
                k.t.localRotation = Quaternion.Euler(rx, 0f, rz);
            }
            for (int i = 0; i < bubbles.Count; i++)
            {
                Bubble b = bubbles[i];
                if (b.t == null) continue;
                Vector3 p = b.t.position;
                p.y += b.speed * dt;
                p.x += Mathf.Sin(time * 0.9f + b.phase) * 0.25f * dt;
                if (p.y > 15.6f)
                {
                    p.y = 0.35f;
                    p.x = Mathf.Sin(b.phase * 3.7f) * 24f;
                    p.z = Mathf.Cos(b.phase * 2.9f) * 24f;
                }
                b.t.position = p;
            }
            for (int i = 0; i < motes.Count; i++)
            {
                Bubble b = motes[i];
                if (b.t == null) continue;
                Vector3 p = b.t.position;
                p.x += Mathf.Sin(time * 0.45f + b.phase) * 0.22f * dt;
                p.y += Mathf.Cos(time * 0.38f + b.phase) * 0.14f * dt;
                p.z += Mathf.Sin(time * 0.4f + b.phase * 1.7f) * 0.22f * dt;
                if (p.x > 27f) p.x = -27f;
                if (p.x < -27f) p.x = 27f;
                if (p.z > 27f) p.z = -27f;
                if (p.z < -27f) p.z = 27f;
                if (p.y > 15.2f) p.y = 1.2f;
                if (p.y < 1f) p.y = 15f;
                b.t.position = p;
            }
            if (sun != null) sun.intensity = sunBase + Mathf.Sin(time * 0.7f) * 0.06f;
        }
    }
}
