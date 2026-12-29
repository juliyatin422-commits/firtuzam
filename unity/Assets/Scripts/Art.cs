using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Firtuzam
{
    /// Procedural meshes, materials and UI textures. The game needs no external assets.
    public static partial class Art
    {
        static Shader stdShader;
        static readonly Dictionary<string, Texture2D> texCache = new Dictionary<string, Texture2D>();
        static readonly Dictionary<string, Mesh> meshCache = new Dictionary<string, Mesh>();

        public static Shader StdShader
        {
            get
            {
                if (stdShader == null) stdShader = Shader.Find("Standard");
                return stdShader;
            }
        }

        public static Material Mat(Color c, float metallic = 0f, float smooth = 0.45f)
        {
            Material m = new Material(StdShader);
            m.color = c;
            m.SetFloat("_Metallic", metallic);
            m.SetFloat("_Glossiness", smooth);
            return m;
        }

        public static Material Glow(Color c, float intensity = 1.6f)
        {
            Material m = Mat(new Color(c.r * 0.55f, c.g * 0.55f, c.b * 0.55f, 1f), 0f, 0.5f);
            m.EnableKeyword("_EMISSION");
            m.SetColor("_EmissionColor", c * intensity);
            m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;
            return m;
        }

        public static Material Glass(Color c, float alpha, bool additive = false)
        {
            Material m = Mat(new Color(c.r, c.g, c.b, alpha), 0f, 0.9f);
            m.SetFloat("_Mode", 3f);
            m.SetInt("_SrcBlend", (int)BlendMode.SrcAlpha);
            m.SetInt("_DstBlend", (int)(additive ? BlendMode.One : BlendMode.OneMinusSrcAlpha));
            m.SetInt("_ZWrite", 0);
            m.DisableKeyword("_ALPHATEST_ON");
            m.DisableKeyword("_ALPHAPREMULTIPLY_ON");
            m.EnableKeyword("_ALPHABLEND_ON");
            m.renderQueue = 3000;
            return m;
        }

        public static GameObject Empty(Transform parent, Vector3 pos, string name = null)
        {
            GameObject go = new GameObject(name ?? "node");
            if (parent != null) go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            return go;
        }

        public static GameObject Prim(PrimitiveType type, Transform parent, Vector3 pos, Vector3 scale, Material mat, string name = null)
        {
            GameObject go = GameObject.CreatePrimitive(type);
            if (name != null) go.name = name;
            Collider col = go.GetComponent<Collider>();
            if (col != null) Object.Destroy(col);
            if (parent != null) go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.transform.localScale = scale;
            go.GetComponent<Renderer>().sharedMaterial = mat;
            return go;
        }

        public static GameObject MeshObj(Mesh mesh, Material mat, Transform parent, Vector3 pos, string name = null)
        {
            GameObject go = new GameObject(name ?? "mesh");
            if (parent != null) go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.AddComponent<MeshFilter>().sharedMesh = mesh;
            go.AddComponent<MeshRenderer>().sharedMaterial = mat;
            return go;
        }

        public static Mesh CachedMesh(string key, System.Func<Mesh> make)
        {
            Mesh m;
            if (meshCache.TryGetValue(key, out m) && m != null) return m;
            m = make();
            meshCache[key] = m;
            return m;
        }

        public static Mesh Cone(float radius, float height, int seg = 8)
        {
            string key = "cone:" + radius + ":" + height + ":" + seg;
            return CachedMesh(key, delegate
            {
                return LatheY(new Vector2[] { new Vector2(0f, radius), new Vector2(height, 0.0005f) }, seg);
            });
        }

        /// Surface of revolution around the Z axis. Profile points are (z, radius) with z ascending.
        public static Mesh LatheZ(Vector2[] profile, int seg)
        {
            int rings = profile.Length;
            List<Vector3> verts = new List<Vector3>();
            List<Vector2> uvs = new List<Vector2>();
            List<int> tris = new List<int>();
            for (int i = 0; i < rings; i++)
            {
                float r = Mathf.Max(0.0001f, profile[i].y);
                for (int j = 0; j <= seg; j++)
                {
                    float a = Mathf.PI * 2f * j / seg;
                    verts.Add(new Vector3(Mathf.Cos(a) * r, Mathf.Sin(a) * r, profile[i].x));
                    uvs.Add(new Vector2((float)j / seg, (float)i / Mathf.Max(1, rings - 1)));
                }
            }
            for (int i = 0; i < rings - 1; i++)
            {
                for (int j = 0; j < seg; j++)
                {
                    int a = i * (seg + 1) + j;
                    int b = a + 1;
                    int c = a + seg + 1;
                    int d = c + 1;
                    tris.Add(a); tris.Add(b); tris.Add(c);
                    tris.Add(b); tris.Add(d); tris.Add(c);
                }
            }
            return Finish(verts, uvs, tris);
        }

        /// Surface of revolution around the Y axis. Profile points are (y, radius) with y ascending.
        public static Mesh LatheY(Vector2[] profile, int seg)
        {
            int rings = profile.Length;
            List<Vector3> verts = new List<Vector3>();
            List<Vector2> uvs = new List<Vector2>();
            List<int> tris = new List<int>();
            for (int i = 0; i < rings; i++)
            {
                float r = Mathf.Max(0.0001f, profile[i].y);
                for (int j = 0; j <= seg; j++)
                {
                    float a = Mathf.PI * 2f * j / seg;
                    verts.Add(new Vector3(Mathf.Cos(a) * r, profile[i].x, Mathf.Sin(a) * r));
                    uvs.Add(new Vector2((float)j / seg, (float)i / Mathf.Max(1, rings - 1)));
                }
            }
            for (int i = 0; i < rings - 1; i++)
            {
                for (int j = 0; j < seg; j++)
                {
                    int a = i * (seg + 1) + j;
                    int b = a + 1;
                    int c = a + seg + 1;
                    int d = c + 1;
                    tris.Add(a); tris.Add(c); tris.Add(b);
                    tris.Add(b); tris.Add(c); tris.Add(d);
                }
            }
            return Finish(verts, uvs, tris);
        }

        static Mesh Finish(List<Vector3> verts, List<Vector2> uvs, List<int> tris)
        {
            Mesh m = new Mesh();
            m.SetVertices(verts);
            m.SetUVs(0, uvs);
            m.SetTriangles(tris, 0);
            m.RecalculateNormals();
            m.RecalculateBounds();
            return m;
        }

        static void AddTri(List<Vector3> v, List<int> t, Vector3 a, Vector3 b, Vector3 c)
        {
            int i = v.Count;
            v.Add(a); v.Add(b); v.Add(c);
            t.Add(i); t.Add(i + 1); t.Add(i + 2);
        }

        /// Flat extruded shape (fins). Points are (y, z), counter-clockwise in that plane.
        public static Mesh Fin(Vector2[] yz, float thick, int fanIndex = 0)
        {
            float h = thick * 0.5f;
            List<Vector3> verts = new List<Vector3>();
            List<int> tris = new List<int>();
            int n = yz.Length;
            for (int k = 1; k < n - 1; k++)
            {
                Vector2 a = yz[fanIndex];
                Vector2 b = yz[(fanIndex + k) % n];
                Vector2 c = yz[(fanIndex + k + 1) % n];
                AddTri(verts, tris, new Vector3(h, a.x, a.y), new Vector3(h, b.x, b.y), new Vector3(h, c.x, c.y));
                AddTri(verts, tris, new Vector3(-h, a.x, a.y), new Vector3(-h, c.x, c.y), new Vector3(-h, b.x, b.y));
            }
            for (int i = 0; i < n; i++)
            {
                Vector2 a = yz[i];
                Vector2 b = yz[(i + 1) % n];
                Vector3 a1 = new Vector3(h, a.x, a.y);
                Vector3 b1 = new Vector3(h, b.x, b.y);
                Vector3 a2 = new Vector3(-h, a.x, a.y);
                Vector3 b2 = new Vector3(-h, b.x, b.y);
                AddTri(verts, tris, a1, b2, b1);
                AddTri(verts, tris, a1, a2, b2);
            }
            Mesh m = new Mesh();
            m.SetVertices(verts);
            m.SetTriangles(tris, 0);
            m.RecalculateNormals();
            m.RecalculateBounds();
            return m;
        }
    }
}
