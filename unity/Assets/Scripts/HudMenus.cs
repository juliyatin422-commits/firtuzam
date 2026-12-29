using UnityEngine;

namespace Firtuzam
{
    public partial class Hud
    {
        void DrawMenu(Game g)
        {
            Panel(new Rect(0f, 0f, vw, VH), 0, new Color(0.01f, 0.05f, 0.09f, 0.42f), new Color(0f, 0f, 0f, 0f), 0f);

            float w = Mathf.Min(620f, vw - 24f);
            float h = 596f;
            float x = (vw - w) * 0.5f;
            float y = 60f;
            Panel(new Rect(x, y, w, h), 30, new Color(0.02f, 0.09f, 0.14f, 0.86f), new Color(0.4f, 0.88f, 1f, 0.85f), 3f);

            int titleSize = Mathf.Clamp(Mathf.RoundToInt(w * 0.16f), 44, 96);
            float titleY = y + 34f;
            LabelShadow(new Rect(x, titleY, w, titleSize + 14f), "FIRTUZAM", titleSize, new Color(0.55f, 0.94f, 1f), TextAnchor.MiddleCenter);
            float subY = titleY + titleSize + 12f;
            Label(new Rect(x, subY, w, 26f), "HIU BERZIRAH  •  PETUALANGAN 3D", 18, new Color(0.84f, 0.93f, 1f, 0.92f), TextAnchor.MiddleCenter);

            float bY = subY + 44f;
            int bSize = w < 400f ? 15 : 18;
            Color bCol = new Color(0.86f, 0.95f, 1f, 0.95f);
            Label(new Rect(x + 10f, bY, w - 20f, 28f), "•  Makan ikan & kepiting", bSize, bCol, TextAnchor.MiddleCenter);
            Label(new Rect(x + 10f, bY + 32f, w - 20f, 28f), "•  Hindari ranjau & ubur-ubur", bSize, bCol, TextAnchor.MiddleCenter);
            Label(new Rect(x + 10f, bY + 64f, w - 20f, 28f), "•  Combo sampai x5, skor tinggi", bSize, bCol, TextAnchor.MiddleCenter);

            float hY = bY + 64f + 52f;
            Label(new Rect(x + 8f, hY, w - 16f, 22f), "WASD / panah / tombol layar: gerak", 14, new Color(0.65f, 0.85f, 0.95f, 0.9f), TextAnchor.MiddleCenter);
            Label(new Rect(x + 8f, hY + 24f, w - 16f, 22f), "SPASI: dash  •  P / ESC: jeda", 14, new Color(0.65f, 0.85f, 0.95f, 0.9f), TextAnchor.MiddleCenter);

            LabelShadow(new Rect(x, hY + 58f, w, 30f), "TERBAIK  " + g.best, 20, new Color(1f, 0.84f, 0.32f), TextAnchor.MiddleCenter);

            float bw = Mathf.Min(300f, w - 70f);
            Rect startR = new Rect((vw - bw) * 0.5f, y + h - 172f, bw, 70f);
            if (Button(startR, "MULAI", 32, new Color(0.1f, 0.56f, 0.68f, 0.96f), Color.white, true))
                g.StartGame();

            float sw = Mathf.Min(220f, w - 90f);
            Rect sndR = new Rect((vw - sw) * 0.5f, y + h - 90f, sw, 46f);
            if (Button(sndR, g.sfx.Muted ? "SUARA: OFF" : "SUARA: ON", 18, new Color(0.07f, 0.22f, 0.32f, 0.9f), new Color(0.85f, 0.96f, 1f), true))
                g.sfx.ToggleMute();
        }

        void DrawPaused(Game g)
        {
            Panel(new Rect(0f, 0f, vw, VH), 0, new Color(0.01f, 0.05f, 0.09f, 0.55f), new Color(0f, 0f, 0f, 0f), 0f);
            float w = Mathf.Min(460f, vw - 30f);
            float h = 330f;
            float x = (vw - w) * 0.5f;
            float y = (VH - h) * 0.5f;
            Panel(new Rect(x, y, w, h), 28, new Color(0.02f, 0.09f, 0.14f, 0.92f), new Color(0.4f, 0.88f, 1f, 0.85f), 3f);
            LabelShadow(new Rect(x, y + 26f, w, 64f), "JEDA", 54, new Color(0.55f, 0.94f, 1f), TextAnchor.MiddleCenter);
            float bw = Mathf.Min(260f, w - 60f);
            if (Button(new Rect((vw - bw) * 0.5f, y + 132f, bw, 64f), "LANJUT", 28, new Color(0.1f, 0.56f, 0.68f, 0.96f), Color.white, true))
                g.TogglePause();
            if (Button(new Rect((vw - bw) * 0.5f, y + 212f, bw, 50f), "MENU", 22, new Color(0.08f, 0.25f, 0.36f, 0.92f), new Color(0.88f, 0.96f, 1f), true))
                g.EnterMenu();
        }

        void DrawOver(Game g)
        {
            Panel(new Rect(0f, 0f, vw, VH), 0, new Color(0.01f, 0.04f, 0.08f, 0.62f), new Color(0f, 0f, 0f, 0f), 0f);
            float w = Mathf.Min(540f, vw - 24f);
            float h = 480f;
            float x = (vw - w) * 0.5f;
            float y = (VH - h) * 0.5f + 10f;
            Panel(new Rect(x, y, w, h), 30, new Color(0.02f, 0.09f, 0.14f, 0.92f), new Color(0.4f, 0.88f, 1f, 0.85f), 3f);

            bool hunger = g.overTitle == "KELAPARAN";
            Color tc = hunger ? new Color(1f, 0.62f, 0.28f) : new Color(1f, 0.38f, 0.34f);
            int titleSize = Mathf.Clamp(Mathf.RoundToInt(w * 0.12f), 36, 64);
            LabelShadow(new Rect(x, y + 26f, w, titleSize + 14f), g.overTitle, titleSize, tc, TextAnchor.MiddleCenter);
            Label(new Rect(x, y + 26f + titleSize + 12f, w, 24f), hunger ? "Kamu lupa makan!" : "Kamu menabrak bahaya!", 16, new Color(0.78f, 0.9f, 1f, 0.9f), TextAnchor.MiddleCenter);

            Label(new Rect(x, y + 132f, w, 20f), "SKOR", 14, new Color(0.62f, 0.86f, 1f, 0.95f), TextAnchor.MiddleCenter);
            LabelShadow(new Rect(x, y + 150f, w, 70f), g.score.ToString(), 60, Color.white, TextAnchor.MiddleCenter);
            LabelShadow(new Rect(x, y + 228f, w, 30f), g.newBest ? "REKOR BARU!" : "TERBAIK  " + g.best, 22, new Color(1f, 0.84f, 0.32f), TextAnchor.MiddleCenter);

            float bw = Mathf.Min(320f, w - 60f);
            if (Button(new Rect((vw - bw) * 0.5f, y + h - 150f, bw, 66f), "MAINKAN LAGI", 28, new Color(0.1f, 0.56f, 0.68f, 0.96f), Color.white, true))
                g.StartGame();
            if (Button(new Rect((vw - bw) * 0.5f, y + h - 74f, bw, 46f), "MENU", 20, new Color(0.08f, 0.25f, 0.36f, 0.92f), new Color(0.88f, 0.96f, 1f), true))
                g.EnterMenu();
        }
    }
}
