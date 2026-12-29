using UnityEngine;

namespace Firtuzam
{
    /// Synthesised sound effects and ambient loop. No audio files are needed.
    public class Sfx : MonoBehaviour
    {
        const int Rate = 22050;
        AudioSource one;
        AudioSource loop;
        AudioClip chomp;
        AudioClip hurt;
        AudioClip dash;
        AudioClip ping;
        AudioClip click;
        AudioClip over;
        AudioClip start;
        public bool Muted { get; private set; }

        public void Setup()
        {
            one = gameObject.AddComponent<AudioSource>();
            one.playOnAwake = false;
            one.spatialBlend = 0f;
            one.volume = 0.9f;

            loop = gameObject.AddComponent<AudioSource>();
            loop.playOnAwake = false;
            loop.loop = true;
            loop.spatialBlend = 0f;
            loop.volume = 0.2f;

            Muted = PlayerPrefs.GetInt("firtuzam.mute", 0) == 1;

            chomp = Make("chomp", ChompData());
            hurt = Make("hurt", HurtData());
            dash = Make("dash", DashData());
            ping = Make("ping", PingData());
            click = Make("click", ClickData(880f));
            over = Make("over", OverData());
            start = Make("start", StartData());

            loop.clip = Make("ambient", AmbientData(4f));
            loop.Play();
            ApplyMute();
        }

        public void ToggleMute()
        {
            Muted = !Muted;
            PlayerPrefs.SetInt("firtuzam.mute", Muted ? 1 : 0);
            ApplyMute();
        }

        void ApplyMute()
        {
            if (loop != null) loop.mute = Muted;
            if (one != null) one.mute = Muted;
        }

        static AudioClip Make(string name, float[] data)
        {
            AudioClip c = AudioClip.Create(name, data.Length, 1, Rate, false);
            c.SetData(data, 0);
            return c;
        }

        void Play(AudioClip c, float vol, float pitch)
        {
            if (c == null || one == null) return;
            one.pitch = pitch;
            one.PlayOneShot(c, vol);
        }

        public void PlayChomp(int combo) { Play(chomp, 0.85f, 1f + 0.06f * Mathf.Clamp(combo - 1, 0, 6)); }
        public void PlayHurt() { Play(hurt, 0.9f, 1f); }
        public void PlayDash() { Play(dash, 0.55f, 1f); }
        public void PlayPing() { Play(ping, 0.5f, 1f); }
        public void PlayClick() { Play(click, 0.45f, 1f); }
        public void PlayOver() { Play(over, 0.8f, 1f); }
        public void PlayStart() { Play(start, 0.7f, 1f); }

        static void AddTone(float[] d, float start, float dur, float f0, float f1, float amp, float decay)
        {
            int s = Mathf.Clamp((int)(start * Rate), 0, d.Length - 2);
            int n = Mathf.Min((int)(dur * Rate), d.Length - s);
            float phase = 0f;
            for (int i = 0; i < n; i++)
            {
                float t = (float)i / Rate;
                float f = Mathf.Lerp(f0, f1, (float)i / n);
                phase += 2f * Mathf.PI * f / Rate;
                float env = Mathf.Min(1f, t * 140f) * Mathf.Exp(-t * decay);
                d[s + i] = Mathf.Clamp(d[s + i] + Mathf.Sin(phase) * amp * env, -1f, 1f);
            }
        }

        static float[] ChompData()
        {
            float[] d = new float[(int)(Rate * 0.22f)];
            AddTone(d, 0f, 0.22f, 230f, 70f, 0.9f, 21f);
            System.Random rng = new System.Random(7);
            for (int i = 0; i < d.Length; i++)
            {
                float t = (float)i / Rate;
                float n = ((float)rng.NextDouble() * 2f - 1f) * Mathf.Exp(-t * 60f) * 0.55f;
                d[i] = Mathf.Clamp(d[i] + n, -1f, 1f);
            }
            return d;
        }

        static float[] HurtData()
        {
            float[] d = new float[(int)(Rate * 0.42f)];
            AddTone(d, 0f, 0.42f, 330f, 65f, 0.75f, 7f);
            AddTone(d, 0f, 0.2f, 150f, 60f, 0.5f, 14f);
            System.Random rng = new System.Random(21);
            for (int i = 0; i < d.Length; i++)
            {
                float t = (float)i / Rate;
                float n = ((float)rng.NextDouble() * 2f - 1f) * Mathf.Exp(-t * 16f) * 0.4f;
                d[i] = Mathf.Clamp(d[i] + n, -1f, 1f);
            }
            return d;
        }

        static float[] DashData()
        {
            float[] d = new float[(int)(Rate * 0.32f)];
            AddTone(d, 0f, 0.3f, 240f, 980f, 0.5f, 5f);
            System.Random rng = new System.Random(3);
            int n = d.Length;
            for (int i = 0; i < n; i++)
            {
                float u = (float)i / n;
                float env = Mathf.Sin(u * Mathf.PI);
                float w = ((float)rng.NextDouble() * 2f - 1f) * env * 0.35f;
                d[i] = Mathf.Clamp(d[i] + w, -1f, 1f);
            }
            return d;
        }

        static float[] PingData()
        {
            float[] d = new float[(int)(Rate * 0.28f)];
            AddTone(d, 0f, 0.28f, 1240f, 1500f, 0.45f, 14f);
            AddTone(d, 0f, 0.28f, 1860f, 2150f, 0.24f, 17f);
            return d;
        }

        static float[] ClickData(float freq)
        {
            float[] d = new float[(int)(Rate * 0.08f)];
            AddTone(d, 0f, 0.08f, freq, freq * 0.8f, 0.55f, 50f);
            return d;
        }

        static float[] StartData()
        {
            float[] d = new float[(int)(Rate * 0.62f)];
            AddTone(d, 0f, 0.2f, 330f, 330f, 0.5f, 8f);
            AddTone(d, 0.13f, 0.2f, 440f, 440f, 0.5f, 8f);
            AddTone(d, 0.26f, 0.2f, 660f, 660f, 0.5f, 8f);
            AddTone(d, 0.39f, 0.22f, 880f, 990f, 0.55f, 7f);
            return d;
        }

        static float[] OverData()
        {
            float[] d = new float[(int)(Rate * 1.0f)];
            AddTone(d, 0f, 0.34f, 392f, 330f, 0.55f, 5f);
            AddTone(d, 0.28f, 0.34f, 330f, 262f, 0.55f, 5f);
            AddTone(d, 0.56f, 0.42f, 262f, 150f, 0.6f, 4f);
            return d;
        }

        static float[] AmbientData(float seconds)
        {
            int n = (int)(Rate * seconds);
            float[] d = new float[n];
            for (int i = 0; i < n; i++)
            {
                float t = (float)i / Rate;
                float mod1 = 0.62f + 0.38f * Mathf.Sin(2f * Mathf.PI * 0.25f * t);
                float mod2 = 0.6f + 0.4f * Mathf.Sin(2f * Mathf.PI * 0.5f * t + 1.3f);
                float s = 0.55f * Mathf.Sin(2f * Mathf.PI * 55f * t) * mod1;
                s += 0.3f * Mathf.Sin(2f * Mathf.PI * 82.5f * t) * mod2;
                s += 0.16f * Mathf.Sin(2f * Mathf.PI * 110f * t + 0.7f) * mod1;
                s += 0.12f * Mathf.Sin(2f * Mathf.PI * 27.5f * t + 2.1f);
                d[i] = Mathf.Clamp(s * 0.5f, -1f, 1f);
            }
            return d;
        }
    }
}
