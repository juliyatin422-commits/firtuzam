using UnityEngine;

namespace Firtuzam
{
    public static partial class Art
    {
        // ---------- UI textures ----------

        public static Texture2D Tex(string key, System.Func<Texture2D> make)
        {
            Texture2D t;
            if (texCache.TryGetValue(key, out t) && t != null) return t;
            t = make();
            texCache[key] = t;
            return t;
        }

        public static Texture2D Solid(Color c)
        {
            string key = "solid:" + c.r + ":" + c.g + ":" + c.b + ":" + c.a;
            return Tex(key, delegate
            {
                Texture2D t = new Texture2D(2, 2, TextureFormat.RGBA32, false);
                t.SetPixels(new Color[] { c, c, c, c });
                t.Apply();
                return t;
            });
        }

        public static Texture2D RoundRect(int w, int h, int radius, Color fill, Color border, float bw)
        {
            string key = "rr:" + w + ":" + h + ":" + radius + ":" + fill + ":" + border + ":" + bw;
            return Tex(key, delegate
            {
                int W = Mathf.Max(2, w);
                int H = Mathf.Max(2, h);
                int rad = Mathf.Clamp(radius, 0, Mathf.Min(W, H) / 2);
                Color[] px = new Color[W * H];
                float hx = W * 0.5f;
                float hy = H * 0.5f;
                float rr = rad;
                for (int y = 0; y < H; y++)
                {
                    for (int x = 0; x < W; x++)
                    {
                        float qx = Mathf.Abs(x + 0.5f - hx) - (hx - rr);
                        float qy = Mathf.Abs(y + 0.5f - hy) - (hy - rr);
                        float ox = Mathf.Max(qx, 0f);
                        float oy = Mathf.Max(qy, 0f);
                        float d = Mathf.Sqrt(ox * ox + oy * oy) + Mathf.Min(Mathf.Max(qx, qy), 0f) - rr;
                        float outer = Mathf.Clamp01(0.5f - d);
                        Color c;
                        if (bw > 0f)
                        {
                            float inner = Mathf.Clamp01(0.5f - (d + bw));
                            c = Color.Lerp(border, fill, inner);
                            c.a = border.a * outer;
                        }
                        else
                        {
                            c = fill;
                            c.a = fill.a * outer;
                        }
                        px[y * W + x] = c;
                    }
                }
                Texture2D t = new Texture2D(W, H, TextureFormat.RGBA32, false);
                t.wrapMode = TextureWrapMode.Clamp;
                t.filterMode = FilterMode.Bilinear;
                t.SetPixels(px);
                t.Apply();
                return t;
            });
        }

        public static Texture2D Heart(int size, Color c)
        {
            string key = "heart:" + size + ":" + c;
            return Tex(key, delegate
            {
                Color[] px = new Color[size * size];
                for (int y = 0; y < size; y++)
                {
                    for (int x = 0; x < size; x++)
                    {
                        int hit = 0;
                        for (int sy = 0; sy < 2; sy++)
                        {
                            for (int sx = 0; sx < 2; sx++)
                            {
                                float u = ((x + (sx + 0.5f) * 0.5f) / size) * 2.9f - 1.45f;
                                float v = 1.35f - ((y + (sy + 0.5f) * 0.5f) / size) * 2.9f;
                                float a = u * u + v * v - 1f;
                                if (a * a * a - u * u * v * v * v <= 0f) hit++;
                            }
                        }
                        Color cc = c;
                        cc.a = c.a * (hit / 4f);
                        px[y * size + x] = cc;
                    }
                }
                Texture2D t = new Texture2D(size, size, TextureFormat.RGBA32, false);
                t.wrapMode = TextureWrapMode.Clamp;
                t.filterMode = FilterMode.Bilinear;
                t.SetPixels(px);
                t.Apply();
                return t;
            });
        }

        public static Texture2D SoftCircle(int size, Color c)
        {
            string key = "soft:" + size + ":" + c;
            return Tex(key, delegate
            {
                Color[] px = new Color[size * size];
                float h = size * 0.5f;
                for (int y = 0; y < size; y++)
                {
                    for (int x = 0; x < size; x++)
                    {
                        float dx = (x + 0.5f - h) / h;
                        float dy = (y + 0.5f - h) / h;
                        float d = Mathf.Clamp01(1f - Mathf.Sqrt(dx * dx + dy * dy));
                        Color cc = c;
                        cc.a = c.a * d * d;
                        px[y * size + x] = cc;
                    }
                }
                Texture2D t = new Texture2D(size, size, TextureFormat.RGBA32, false);
                t.wrapMode = TextureWrapMode.Clamp;
                t.filterMode = FilterMode.Bilinear;
                t.SetPixels(px);
                t.Apply();
                return t;
            });
        }
    }
}
