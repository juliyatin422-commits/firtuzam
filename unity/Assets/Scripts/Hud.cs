using System.Collections.Generic;
using UnityEngine;

namespace Firtuzam
{
    /// HUD, menus, floating score texts and on-screen touch controls (IMGUI).
    public partial class Hud : MonoBehaviour
    {
        public bool holdLeft, holdRight, holdUp, holdDown, holdDash;

        class Floater
        {
            public Vector3 world;
            public string text;
            public string sub;
            public Color color;
            public float t;
            public float max;
        }

        const float VH = 720f;
        readonly List<Floater> floaters = new List<Floater>();
        readonly Dictionary<string, GUIStyle> styles = new Dictionary<string, GUIStyle>();
        readonly Dictionary<string, GUIStyle> btnStyles = new Dictionary<string, GUIStyle>();
        float scale = 1f;
        float vw = 1280f;
        GUIStyle labelBase;

        public void AddFloater(Vector3 world, string text, Color color, string sub)
        {
            Floater f = new Floater();
            f.world = world;
            f.text = text;
            f.sub = sub;
            f.color = color;
            f.max = 0.95f;
            f.t = f.max;
            floaters.Add(f);
        }

        void Update()
        {
            float dt = Time.deltaTime;
            for (int i = floaters.Count - 1; i >= 0; i--)
            {
                floaters[i].t -= dt;
                if (floaters[i].t <= 0f) floaters.RemoveAt(i);
            }
        }

        static Color Lighter(Color c, float d)
        {
            return new Color(Mathf.Clamp01(c.r + d), Mathf.Clamp01(c.g + d), Mathf.Clamp01(c.b + d), c.a);
        }

        GUIStyle Style(int size, Color color, TextAnchor anchor, bool wrap)
        {
            string key = size + "|" + color + "|" + (int)anchor + "|" + wrap;
            GUIStyle s;
            if (styles.TryGetValue(key, out s)) return s;
            s = new GUIStyle(labelBase);
            s.fontSize = size;
            s.fontStyle = FontStyle.Bold;
            s.alignment = anchor;
            s.normal.textColor = color;
            s.hover.textColor = color;
            s.active.textColor = color;
            s.wordWrap = wrap;
            s.richText = true;
            s.clipping = TextClipping.Overflow;
            s.padding = new RectOffset(0, 0, 0, 0);
            s.margin = new RectOffset(0, 0, 0, 0);
            styles[key] = s;
            return s;
        }

        void Label(Rect r, string text, int size, Color c, TextAnchor a)
        {
            GUI.Label(r, text, Style(size, c, a, false));
        }

        void LabelShadow(Rect r, string text, int size, Color c, TextAnchor a)
        {
            GUI.Label(new Rect(r.x + 2f, r.y + 2f, r.width, r.height), text, Style(size, new Color(0f, 0f, 0f, 0.6f), a, false));
            GUI.Label(r, text, Style(size, c, a, false));
        }

        void Panel(Rect r, int radius, Color fill, Color border, float bw)
        {
            int w = Mathf.Max(2, Mathf.RoundToInt(r.width));
            int h = Mathf.Max(2, Mathf.RoundToInt(r.height));
            GUI.DrawTexture(r, Art.RoundRect(w, h, radius, fill, border, bw), ScaleMode.StretchToFill, true);
        }

        GUIStyle ButtonStyle(Rect r, int size, Color fill, Color textCol, bool outline)
        {
            int w = Mathf.Max(2, Mathf.RoundToInt(r.width));
            int h = Mathf.Max(2, Mathf.RoundToInt(r.height));
            string key = w + "x" + h + "|" + size + "|" + fill + "|" + textCol + "|" + outline;
            GUIStyle s;
            if (btnStyles.TryGetValue(key, out s)) return s;
            int rad = Mathf.Min(h / 2, 28);
            Color borderCol = outline ? new Color(0.55f, 0.92f, 1f, 0.95f) : new Color(0f, 0f, 0f, 0f);
            Color act = new Color(fill.r * 0.86f, fill.g * 0.86f, fill.b * 0.86f, fill.a);
            s = new GUIStyle();
            s.font = GUI.skin.font;
            s.fontSize = size;
            s.fontStyle = FontStyle.Bold;
            s.alignment = TextAnchor.MiddleCenter;
            s.normal.background = Art.RoundRect(w, h, rad, fill, borderCol, outline ? 2f : 0f);
            s.hover.background = Art.RoundRect(w, h, rad, Lighter(fill, 0.12f), borderCol, outline ? 2f : 0f);
            s.active.background = Art.RoundRect(w, h, rad, act, borderCol, outline ? 2f : 0f);
            s.focused.background = s.normal.background;
            s.normal.textColor = textCol;
            s.hover.textColor = textCol;
            s.active.textColor = textCol;
            s.focused.textColor = textCol;
            s.border = new RectOffset(0, 0, 0, 0);
            s.padding = new RectOffset(0, 0, 0, 0);
            s.margin = new RectOffset(0, 0, 0, 0);
            s.richText = false;
            btnStyles[key] = s;
            return s;
        }

        bool Button(Rect r, string text, int size, Color fill, Color textCol, bool outline = true)
        {
            bool pressed = GUI.Button(r, text, ButtonStyle(r, size, fill, textCol, outline));
            if (pressed) Game.I.Click();
            return pressed;
        }

        void OnGUI()
        {
            Game g = Game.I;
            if (g == null) return;
            scale = Mathf.Max(0.1f, Screen.height / VH);
            vw = Screen.width / scale;
            GUI.matrix = Matrix4x4.Scale(new Vector3(scale, scale, 1f));
            if (labelBase == null) labelBase = new GUIStyle(GUI.skin.label);

            holdLeft = holdRight = holdUp = holdDown = holdDash = false;

            if (g.phase == Game.Phase.Play || g.phase == Game.Phase.Paused) DrawGameHud(g);
            if (g.phase == Game.Phase.Play) DrawControls(g);
            DrawFloaters(g);
            if (g.phase == Game.Phase.Menu) DrawMenu(g);
            else if (g.phase == Game.Phase.Paused) DrawPaused(g);
            else if (g.phase == Game.Phase.Over) DrawOver(g);
        }

        void DrawGameHud(Game g)
        {
            Panel(new Rect(10f, 8f, vw - 20f, 104f), 22, new Color(0.02f, 0.08f, 0.13f, 0.62f), new Color(0.35f, 0.8f, 1f, 0.32f), 2f);

            Label(new Rect(28f, 14f, 200f, 18f), "SKOR", 14, new Color(0.62f, 0.86f, 1f, 0.95f), TextAnchor.UpperLeft);
            LabelShadow(new Rect(26f, 26f, 240f, 46f), g.score.ToString(), 40, Color.white, TextAnchor.UpperLeft);

            if (g.combo >= 2 && g.comboTimer > 0f)
            {
                float k = Mathf.Clamp01(g.comboTimer / Cfg.ComboWindow);
                LabelShadow(new Rect(174f, 26f, 130f, 30f), "COMBO x" + g.combo, 22, new Color(1f, 0.84f, 0.32f), TextAnchor.MiddleLeft);
                Panel(new Rect(174f, 58f, 110f, 8f), 4, new Color(1f, 0.84f, 0.32f, 0.22f), new Color(0f, 0f, 0f, 0f), 0f);
                Panel(new Rect(174f, 58f, Mathf.Max(4f, 110f * k), 8f), 4, new Color(1f, 0.84f, 0.32f, 0.95f), new Color(0f, 0f, 0f, 0f), 0f);
            }

            // Pause and sound buttons
            Rect pauseR = new Rect(vw - 54f, 16f, 40f, 40f);
            Rect muteR = new Rect(vw - 100f, 16f, 40f, 40f);
            if (Button(pauseR, "II", 18, new Color(0.08f, 0.24f, 0.34f, 0.9f), new Color(0.85f, 0.96f, 1f), true))
                g.TogglePause();
            string muteLabel = g.sfx.Muted ? "x" : "))";
            if (Button(muteR, muteLabel, 16, new Color(0.08f, 0.24f, 0.34f, 0.9f), new Color(0.85f, 0.96f, 1f), true))
                g.sfx.ToggleMute();

            // Lives
            Texture2D heart = Art.Heart(26, new Color(1f, 0.32f, 0.4f));
            Texture2D heartOff = Art.Heart(26, new Color(0.25f, 0.32f, 0.4f, 0.7f));
            for (int i = 0; i < Cfg.MaxLives; i++)
            {
                Rect r = new Rect(vw - 30f - i * 30f, 62f, 26f, 26f);
                GUI.DrawTexture(r, i < g.lives ? heart : heartOff, ScaleMode.StretchToFill, true);
            }

            // Hunger bar
            Label(new Rect(28f, 64f, 220f, 18f), "WAKTU MAKAN", 13, new Color(0.72f, 0.9f, 1f, 0.9f), TextAnchor.MiddleLeft);
            int secs = Mathf.Max(0, Mathf.CeilToInt(g.meal));
            bool low = g.meal <= 10f && g.phase == Game.Phase.Play;
            Color timeCol = low ? new Color(1f, 0.45f, 0.35f) : new Color(0.8f, 0.95f, 1f);
            Label(new Rect(vw - 130f, 64f, 100f, 18f), secs + " dtk", 13, timeCol, TextAnchor.MiddleRight);

            float barX = 28f;
            float barY = 86f;
            float barW = vw - 56f;
            float k2 = Mathf.Clamp01(g.meal / Cfg.MealTime);
            Color fillCol;
            if (k2 < 0.35f) fillCol = Color.Lerp(new Color(1f, 0.3f, 0.25f), new Color(1f, 0.62f, 0.25f), k2 / 0.35f);
            else fillCol = Color.Lerp(new Color(1f, 0.62f, 0.25f), new Color(0.25f, 0.9f, 0.95f), (k2 - 0.35f) / 0.65f);
            if (low) fillCol.a = 0.75f + 0.25f * Mathf.Sin(Time.time * 12f);
            Panel(new Rect(barX, barY, barW, 14f), 7, new Color(0.03f, 0.1f, 0.15f, 0.85f), new Color(0.4f, 0.75f, 0.9f, 0.35f), 1f);
            if (k2 > 0.005f)
                Panel(new Rect(barX + 2f, barY + 2f, Mathf.Max(3f, (barW - 4f) * k2), 10f), 5, fillCol, new Color(0f, 0f, 0f, 0f), 0f);
        }

        void DrawControls(Game g)
        {
            float cx = 92f;
            float cy = VH - 100f;
            Color padFill = new Color(0.06f, 0.2f, 0.3f, 0.72f);
            Color padText = new Color(0.85f, 0.96f, 1f);

            Panel(new Rect(cx - 16f, cy - 16f, 32f, 32f), 16, new Color(0.08f, 0.26f, 0.38f, 0.6f), new Color(0.45f, 0.88f, 1f, 0.6f), 2f);

            Rect up = new Rect(cx - 31f, cy - 98f, 62f, 62f);
            Rect down = new Rect(cx - 31f, cy + 36f, 62f, 62f);
            Rect left = new Rect(cx - 93f, cy - 31f, 62f, 62f);
            Rect right = new Rect(cx + 31f, cy - 31f, 62f, 62f);

            if (GUI.RepeatButton(up, "^", ButtonStyle(up, 30, padFill, padText, true))) holdUp = true;
            if (GUI.RepeatButton(down, "v", ButtonStyle(down, 30, padFill, padText, true))) holdDown = true;
            if (GUI.RepeatButton(left, "<", ButtonStyle(left, 30, padFill, padText, true))) holdLeft = true;
            if (GUI.RepeatButton(right, ">", ButtonStyle(right, 30, padFill, padText, true))) holdRight = true;

            Rect dashR = new Rect(vw - 118f, VH - 132f, 102f, 102f);
            float ready = g.shark != null ? g.shark.DashReady : 1f;
            Color dFill = Color.Lerp(new Color(0.1f, 0.18f, 0.24f, 0.75f), new Color(0.1f, 0.55f, 0.7f, 0.9f), ready);
            if (GUI.RepeatButton(dashR, ready >= 1f ? "DASH" : Mathf.RoundToInt(ready * 100f) + "%", ButtonStyle(dashR, 22, dFill, padText, true))) holdDash = true;
        }

        void DrawFloaters(Game g)
        {
            if (floaters.Count == 0 || g.cam == null) return;
            for (int i = 0; i < floaters.Count; i++)
            {
                Floater f = floaters[i];
                Vector3 sp = g.cam.WorldToScreenPoint(f.world);
                if (sp.z < 0f) continue;
                float k = f.t / f.max;
                float rise = (1f - k) * 48f;
                float vx = sp.x / scale;
                float vy = (Screen.height - sp.y) / scale - rise;
                Color c = f.color;
                c.a = Mathf.Clamp01(k * 1.9f);
                string txt = f.text + (string.IsNullOrEmpty(f.sub) ? "" : "  " + f.sub);
                LabelShadow(new Rect(vx - 130f, vy - 20f, 260f, 40f), txt, 26, c, TextAnchor.MiddleCenter);
            }
        }
    }
}
