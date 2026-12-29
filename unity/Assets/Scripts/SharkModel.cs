using System.Collections.Generic;
using UnityEngine;

namespace Firtuzam
{
    public partial class Shark
    {
        static readonly Vector2[] BodyProfile =
        {
            new Vector2(-2.42f, 0.001f),
            new Vector2(-2.40f, 0.09f),
            new Vector2(-2.10f, 0.16f),
            new Vector2(-1.70f, 0.28f),
            new Vector2(-1.25f, 0.42f),
            new Vector2(-0.80f, 0.56f),
            new Vector2(-0.35f, 0.66f),
            new Vector2(0.20f, 0.68f),
            new Vector2(0.75f, 0.62f),
            new Vector2(1.20f, 0.50f),
            new Vector2(1.55f, 0.34f),
            new Vector2(1.85f, 0.16f),
            new Vector2(2.05f, 0.02f),
        };

        static float RadiusAt(float z)
        {
            if (z <= BodyProfile[0].x) return BodyProfile[0].y;
            for (int i = 1; i < BodyProfile.Length; i++)
            {
                if (z <= BodyProfile[i].x)
                {
                    float t = Mathf.InverseLerp(BodyProfile[i - 1].x, BodyProfile[i].x, z);
                    return Mathf.Lerp(BodyProfile[i - 1].y, BodyProfile[i].y, t);
                }
            }
            return BodyProfile[BodyProfile.Length - 1].y;
        }

        GameObject Band(Transform parent, float z0, float z1, float lift, Material mat, string name, float edgeW = 0.09f)
        {
            int steps = 8;
            Vector2[] p = new Vector2[steps + 1];
            for (int i = 0; i <= steps; i++)
            {
                float z = Mathf.Lerp(z0, z1, (float)i / steps);
                float e0 = Mathf.Clamp01((z - z0) / edgeW);
                float e1 = Mathf.Clamp01((z1 - z) / edgeW);
                float edge = Mathf.Min(e0, e1);
                float r = RadiusAt(z) + lift * edge - 0.02f * (1f - edge);
                p[i] = new Vector2(z, Mathf.Max(0.02f, r));
            }
            return Art.MeshObj(Art.LatheZ(p, 22), mat, parent, Vector3.zero, name);
        }

        public void Build(Transform parent)
        {
            transform.SetParent(parent, false);
            model = Art.Empty(transform, Vector3.zero, "Model").transform;

            bodyMat = Art.Mat(new Color(0.26f, 0.46f, 0.62f), 0.62f, 0.62f);
            plateMat = Art.Mat(new Color(0.40f, 0.47f, 0.55f), 0.86f, 0.72f);
            bodyMat.EnableKeyword("_EMISSION");
            plateMat.EnableKeyword("_EMISSION");
            bodyMat.SetColor("_EmissionColor", Color.black);
            plateMat.SetColor("_EmissionColor", Color.black);

            Material darkMat = Art.Mat(new Color(0.04f, 0.07f, 0.10f), 0.3f, 0.55f);
            Material eyeMat = Art.Glow(new Color(0.25f, 0.95f, 1f), 2.6f);
            Material seamMat = Art.Glow(new Color(0.16f, 0.85f, 1f), 1.5f);
            Material toothMat = Art.Mat(new Color(0.95f, 0.97f, 0.95f), 0.1f, 0.8f);

            // Body
            Art.MeshObj(Art.LatheZ(BodyProfile, 24), bodyMat, model, Vector3.zero, "Body");

            // Armour plates and glowing seams
            Band(model, 0.86f, 1.32f, 0.055f, plateMat, "PlateHead");
            Band(model, 0.28f, 0.74f, 0.05f, plateMat, "Plate1");
            Band(model, -0.32f, 0.16f, 0.05f, plateMat, "Plate2");
            Band(model, -0.95f, -0.44f, 0.05f, plateMat, "Plate3");
            Band(model, -1.62f, -1.06f, 0.045f, plateMat, "Plate4");
            Band(model, 0.755f, 0.805f, 0.075f, seamMat, "Seam1", 0.02f);
            Band(model, 0.175f, 0.225f, 0.075f, seamMat, "Seam2", 0.02f);
            Band(model, -0.405f, -0.355f, 0.075f, seamMat, "Seam3", 0.02f);
            Band(model, -1.015f, -0.965f, 0.07f, seamMat, "Seam4", 0.02f);

            // Eyes and sockets
            for (int s = -1; s <= 1; s += 2)
            {
                Art.Prim(PrimitiveType.Sphere, model, new Vector3(s * 0.365f, 0.14f, 1.26f), new Vector3(0.25f, 0.25f, 0.25f), darkMat, "Socket");
                Art.Prim(PrimitiveType.Sphere, model, new Vector3(s * 0.40f, 0.14f, 1.29f), new Vector3(0.15f, 0.15f, 0.15f), eyeMat, "Eye");
                Art.Prim(PrimitiveType.Sphere, model, new Vector3(s * 0.10f, 0.0f, 1.88f), new Vector3(0.06f, 0.05f, 0.06f), darkMat, "Nostril");

                // Gills
                for (int k = 0; k < 3; k++)
                {
                    float gz = 1.0f - k * 0.12f;
                    float gr = RadiusAt(gz);
                    Art.Prim(PrimitiveType.Cube, model, new Vector3(s * (gr - 0.02f), -0.05f, gz), new Vector3(0.05f, 0.36f, 0.05f), darkMat, "Gill");
                }
            }

            // Mouth cavity and upper teeth
            Art.Prim(PrimitiveType.Sphere, model, new Vector3(0f, -0.17f, 1.6f), new Vector3(0.36f, 0.18f, 0.34f), darkMat, "Mouth");
            float[] tx = { -0.15f, -0.055f, 0.055f, 0.15f };
            for (int i = 0; i < tx.Length; i++)
            {
                GameObject tooth = Art.MeshObj(Art.Cone(0.035f, 0.12f, 6), toothMat, model, new Vector3(tx[i], -0.25f, 1.62f + (i % 2) * 0.05f), "Tooth");
                tooth.transform.localRotation = Quaternion.Euler(180f, 0f, 0f);
            }

            // Lower jaw
            jaw = Art.Empty(model, new Vector3(0f, -0.24f, 1.24f), "Jaw").transform;
            Art.Prim(PrimitiveType.Sphere, jaw, new Vector3(0f, -0.02f, 0.26f), new Vector3(0.52f, 0.18f, 0.78f), bodyMat, "JawMesh");
            float[] jx = { -0.12f, -0.04f, 0.04f, 0.12f };
            for (int i = 0; i < jx.Length; i++)
            {
                Art.MeshObj(Art.Cone(0.032f, 0.1f, 6), toothMat, jaw, new Vector3(jx[i], 0.06f, 0.3f), "ToothL");
            }

            // Dorsal fin
            Art.MeshObj(Art.Fin(new Vector2[] { new Vector2(0.5f, 0.65f), new Vector2(0.4f, -1.25f), new Vector2(1.48f, -0.75f) }, 0.1f), plateMat, model, Vector3.zero, "DorsalFin");

            // Pectoral fins
            Mesh finMesh = Art.Fin(new Vector2[] { new Vector2(0f, 0.55f), new Vector2(-0.62f, -0.95f), new Vector2(0f, -0.55f) }, 0.09f);
            for (int s = -1; s <= 1; s += 2)
            {
                GameObject f = Art.MeshObj(finMesh, plateMat, model, new Vector3(s * 0.58f, -0.2f, 0.55f), "PectoralFin");
                f.transform.localRotation = Quaternion.Euler(0f, -s * 18f, s * 50f);
                if (s < 0) { finL = f.transform; finLBase = f.transform.localRotation; }
                else { finR = f.transform; finRBase = f.transform.localRotation; }
            }

            // Pelvic fins
            Mesh pelvic = Art.Fin(new Vector2[] { new Vector2(0f, 0.3f), new Vector2(-0.34f, -0.5f), new Vector2(0f, -0.28f) }, 0.07f);
            for (int s = -1; s <= 1; s += 2)
            {
                GameObject f = Art.MeshObj(pelvic, bodyMat, model, new Vector3(s * 0.3f, -0.44f, -0.95f), "PelvicFin");
                f.transform.localRotation = Quaternion.Euler(0f, 0f, s * 38f);
            }

            // Tail fin (pivot at the tail base, swishes side to side)
            tailPivot = Art.Empty(model, new Vector3(0f, 0f, -2.35f), "Tail").transform;
            Vector2[] tailShape =
            {
                new Vector2(0.28f, 0.4f),
                new Vector2(-0.24f, 0.4f),
                new Vector2(-0.72f, -1.05f),
                new Vector2(0.08f, -0.5f),
                new Vector2(1.02f, -1.15f),
            };
            Art.MeshObj(Art.Fin(tailShape, 0.09f, 3), plateMat, tailPivot, Vector3.zero, "TailFin");

            // Glow accents on the tail hinge
            Art.Prim(PrimitiveType.Sphere, model, new Vector3(0f, 0f, -2.3f), new Vector3(0.34f, 0.34f, 0.22f), seamMat, "TailGlow");

            rends.Clear();
            Renderer[] found = model.GetComponentsInChildren<Renderer>(true);
            for (int i = 0; i < found.Length; i++) rends.Add(found[i]);
        }
    }
}
