using UnityEngine;

namespace Firtuzam
{
    /// Spiked naval mine that floats and blinks red.
    public class Mine
    {
        public Transform t;
        public Vector3 basePos;
        public float phase;
        public float radius = 0.82f;
        Light light;
        Material coreMat;

        public Mine(Transform parent, Vector3 pos)
        {
            basePos = pos;
            phase = Random.Range(0f, 20f);
            t = Art.Empty(parent, pos, "Mine").transform;

            Material bodyMat = Art.Mat(new Color(0.15f, 0.17f, 0.21f), 0.82f, 0.72f);
            Material spikeMat = Art.Mat(new Color(0.30f, 0.33f, 0.38f), 0.9f, 0.75f);
            coreMat = Art.Mat(new Color(0.45f, 0.08f, 0.06f), 0f, 0.6f);
            coreMat.EnableKeyword("_EMISSION");
            coreMat.SetColor("_EmissionColor", new Color(1f, 0.15f, 0.1f) * 2f);
            coreMat.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;

            Art.Prim(PrimitiveType.Sphere, t, Vector3.zero, new Vector3(1.15f, 1.15f, 1.15f), bodyMat, "Ball");

            Vector3[] dirs =
            {
                Vector3.up, Vector3.down, Vector3.left, Vector3.right, Vector3.forward, Vector3.back,
                new Vector3(1f, 0f, 1f).normalized, new Vector3(-1f, 0f, 1f).normalized,
                new Vector3(1f, 0f, -1f).normalized, new Vector3(-1f, 0f, -1f).normalized,
            };
            Mesh spike = Art.Cone(0.11f, 0.4f, 6);
            for (int i = 0; i < dirs.Length; i++)
            {
                GameObject s = Art.MeshObj(spike, spikeMat, t, dirs[i] * 0.5f, "Spike");
                s.transform.localRotation = Quaternion.FromToRotation(Vector3.up, dirs[i]);
            }

            Art.Prim(PrimitiveType.Sphere, t, new Vector3(0f, 0.63f, 0f), new Vector3(0.26f, 0.26f, 0.26f), coreMat, "Core");

            GameObject lgo = Art.Empty(t, new Vector3(0f, 0.8f, 0f), "Light");
            light = lgo.AddComponent<Light>();
            light.type = LightType.Point;
            light.color = new Color(1f, 0.25f, 0.16f);
            light.range = 8f;
            light.intensity = 2f;
            light.shadows = LightShadows.None;
        }

        public void UpdateMine(float dt, float time)
        {
            t.position = new Vector3(basePos.x, basePos.y + Mathf.Sin(time * 1.3f + phase) * 0.35f, basePos.z);
            t.Rotate(0f, 24f * dt, 0f, Space.World);
            float k = 0.5f + 0.5f * Mathf.Sin(time * 4f + phase);
            if (light != null) light.intensity = 0.7f + k * 2.6f;
            if (coreMat != null) coreMat.SetColor("_EmissionColor", new Color(1f, 0.15f, 0.1f) * (0.8f + k * 2.6f));
        }
    }

    /// Translucent jellyfish with glowing tentacles.
    public class Jelly
    {
        public Transform t;
        public Vector3 basePos;
        public float phase;
        public float radius = 0.85f;
        Light light;
        Transform[] tentacles;
        float[] tentaclePhase;

        public Jelly(Transform parent, Vector3 pos, bool violet)
        {
            basePos = pos;
            phase = Random.Range(0f, 20f);
            t = Art.Empty(parent, pos, "Jelly").transform;

            Color c = violet ? new Color(0.72f, 0.42f, 1f) : new Color(0.3f, 0.88f, 1f);
            Material dome = Art.Glass(c, 0.52f);
            dome.EnableKeyword("_EMISSION");
            dome.SetColor("_EmissionColor", c * 0.75f);
            dome.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;
            Material tent = Art.Glass(new Color(c.r * 0.9f, c.g * 0.9f, c.b * 0.9f, 1f), 0.72f);
            tent.EnableKeyword("_EMISSION");
            tent.SetColor("_EmissionColor", c * 1.05f);
            Material core = Art.Glow(c, 2.2f);

            Vector2[] profile =
            {
                new Vector2(0f, 0.46f),
                new Vector2(0.14f, 0.5f),
                new Vector2(0.32f, 0.4f),
                new Vector2(0.48f, 0.24f),
                new Vector2(0.6f, 0.08f),
                new Vector2(0.65f, 0.001f),
            };
            Art.MeshObj(Art.LatheY(profile, 20), dome, t, Vector3.zero, "Dome");
            Art.Prim(PrimitiveType.Sphere, t, new Vector3(0f, 0.26f, 0f), new Vector3(0.34f, 0.3f, 0.34f), core, "Core");

            tentacles = new Transform[6];
            tentaclePhase = new float[6];
            for (int i = 0; i < 6; i++)
            {
                float a = Mathf.PI * 2f * i / 6f;
                GameObject pivot = Art.Empty(t, new Vector3(Mathf.Cos(a) * 0.3f, 0.02f, Mathf.Sin(a) * 0.3f), "Tentacle");
                Art.Prim(PrimitiveType.Cylinder, pivot.transform, new Vector3(0f, -0.5f, 0f), new Vector3(0.045f, 0.5f, 0.045f), tent, "TentacleMesh");
                tentacles[i] = pivot.transform;
                tentaclePhase[i] = Random.Range(0f, 6f);
            }

            GameObject lgo = Art.Empty(t, new Vector3(0f, 0.3f, 0f), "Light");
            light = lgo.AddComponent<Light>();
            light.type = LightType.Point;
            light.color = c;
            light.range = 7f;
            light.intensity = 1.7f;
            light.shadows = LightShadows.None;
        }

        public void UpdateJelly(float dt, float time)
        {
            Vector3 p = basePos;
            p.x += Mathf.Sin(time * 0.35f + phase) * 1.2f;
            p.y += Mathf.Sin(time * 0.6f + phase) * 1.0f;
            p.z += Mathf.Cos(time * 0.3f + phase) * 1.2f;
            t.position = p;
            t.Rotate(0f, 14f * dt, 0f, Space.World);
            float pulse = 0.5f + 0.5f * Mathf.Sin(time * 2.2f + phase);
            t.localScale = new Vector3(1f + pulse * 0.06f, 1f - pulse * 0.06f, 1f + pulse * 0.06f);
            if (light != null) light.intensity = 1.2f + pulse * 1.0f;
            for (int i = 0; i < tentacles.Length; i++)
            {
                if (tentacles[i] == null) continue;
                float tp = time * 2f + tentaclePhase[i];
                tentacles[i].localRotation = Quaternion.Euler(Mathf.Sin(tp) * 16f, 0f, Mathf.Cos(tp * 0.8f) * 16f);
            }
        }
    }
}
