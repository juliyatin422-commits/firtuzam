using System.Collections.Generic;
using UnityEngine;

namespace Firtuzam
{
    /// Pooled glowing spheres for eating bursts, hits and dash trails.
    public class Fx : MonoBehaviour
    {
        class P
        {
            public Transform t;
            public Vector3 v;
            public float life;
            public float max;
            public float size;
            public Material mat;
            public bool active;
        }

        readonly List<P> pool = new List<P>();
        Transform root;
        Mesh sphereMesh;
        readonly Vector3 baseScale = new Vector3(0.28f, 0.28f, 0.28f);

        public void Setup(Transform parent)
        {
            root = Art.Empty(parent, Vector3.zero, "Fx").transform;
            GameObject tmp = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            sphereMesh = tmp.GetComponent<MeshFilter>().sharedMesh;
            Object.Destroy(tmp);
        }

        P Get()
        {
            for (int i = 0; i < pool.Count; i++)
            {
                if (!pool[i].active) return pool[i];
            }
            GameObject go = new GameObject("p");
            go.transform.SetParent(root, false);
            go.AddComponent<MeshFilter>().sharedMesh = sphereMesh;
            MeshRenderer mr = go.AddComponent<MeshRenderer>();
            Material m = Art.Mat(Color.white, 0f, 0.4f);
            m.EnableKeyword("_EMISSION");
            m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;
            mr.sharedMaterial = m;
            mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            P p = new P();
            p.t = go.transform;
            p.mat = m;
            pool.Add(p);
            return p;
        }

        void SetColor(P p, Color c, float intensity)
        {
            p.mat.SetColor("_EmissionColor", c * intensity);
            p.mat.color = new Color(c.r * 0.6f, c.g * 0.6f, c.b * 0.6f, 1f);
        }

        public void Burst(Vector3 pos, Color c, int count, float speed, float size, float life)
        {
            for (int i = 0; i < count; i++)
            {
                P p = Get();
                p.active = true;
                p.t.position = pos + Random.insideUnitSphere * 0.2f;
                p.v = Random.onUnitSphere * speed * (0.35f + Random.value * 0.8f) + Vector3.up * 0.5f;
                p.max = life * (0.7f + Random.value * 0.6f);
                p.life = p.max;
                p.size = size * (0.6f + Random.value * 0.8f);
                p.t.localScale = baseScale * p.size;
                SetColor(p, c, 1.9f);
                p.t.gameObject.SetActive(true);
            }
        }

        /// Soft trail used while dashing.
        public void Trail(Vector3 pos, Color c, float size)
        {
            P p = Get();
            p.active = true;
            p.t.position = pos + Random.insideUnitSphere * 0.25f;
            p.v = Random.onUnitSphere * 0.5f + Vector3.up * 0.35f;
            p.max = 0.55f;
            p.life = p.max;
            p.size = size * (0.7f + Random.value * 0.6f);
            p.t.localScale = baseScale * p.size;
            SetColor(p, c, 1.2f);
            p.t.gameObject.SetActive(true);
        }

        public void ClearAll()
        {
            for (int i = 0; i < pool.Count; i++)
            {
                pool[i].active = false;
                if (pool[i].t != null) pool[i].t.gameObject.SetActive(false);
            }
        }

        public void UpdateFx(float dt)
        {
            for (int i = 0; i < pool.Count; i++)
            {
                P p = pool[i];
                if (!p.active) continue;
                p.life -= dt;
                if (p.life <= 0f)
                {
                    p.active = false;
                    p.t.gameObject.SetActive(false);
                    continue;
                }
                p.t.position += p.v * dt;
                p.v *= 1f - Mathf.Clamp01(2.2f * dt);
                p.v.y += 0.9f * dt;
                float k = p.life / p.max;
                p.t.localScale = baseScale * p.size * (0.35f + 0.65f * k);
            }
        }
    }
}
