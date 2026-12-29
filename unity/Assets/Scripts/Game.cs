using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Firtuzam
{
    /// Entry point. The world is built at runtime, so any empty scene works.
    public partial class Game : MonoBehaviour
    {
        public static Game I;

        public enum Phase { Menu, Play, Paused, Over }

        public Phase phase = Phase.Menu;
        public string overTitle = "";
        public int score;
        public int best;
        public int lives;
        public float meal;
        public float elapsed;
        public int combo;
        public float comboTimer;
        public bool newBest;

        public Shark shark;
        public Camera cam;
        public Hud hud;
        public Sfx sfx;
        public Fx fx;

        readonly List<Fish> fishes = new List<Fish>();
        readonly List<Crab> crabs = new List<Crab>();
        readonly List<Mine> mines = new List<Mine>();
        readonly List<Jelly> jellies = new List<Jelly>();

        static readonly Color[] FishColors =
        {
            new Color(1f, 0.55f, 0.22f),
            new Color(0.28f, 0.85f, 0.96f),
            new Color(1f, 0.45f, 0.62f),
            new Color(0.98f, 0.84f, 0.32f),
            new Color(0.56f, 0.93f, 0.42f),
        };

        Transform world;
        Ocean ocean;
        Vector3 camPos;
        Quaternion camRot;
        float camShake;
        float goldenTimer;
        float trailAcc;
        bool dashPrev;

        void Awake()
        {
            I = this;
            SetupScene();
        }

        void Start()
        {
            EnterMenu();
        }

        void SetupScene()
        {
            Application.targetFrameRate = 60;
            QualitySettings.vSyncCount = 1;

            GameObject cgo = new GameObject("Main Camera");
            cgo.tag = "MainCamera";
            cam = cgo.AddComponent<Camera>();
            cam.fieldOfView = 62f;
            cam.nearClipPlane = 0.12f;
            cam.farClipPlane = 260f;
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = new Color(0.035f, 0.16f, 0.25f);
            cgo.AddComponent<AudioListener>();
            cgo.transform.position = new Vector3(0f, 12f, -16f);
            cgo.transform.rotation = Quaternion.Euler(12f, 0f, 0f);

            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = new Color(0.04f, 0.19f, 0.29f);
            RenderSettings.fogDensity = 0.016f;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.22f, 0.5f, 0.66f);
            RenderSettings.ambientEquatorColor = new Color(0.1f, 0.3f, 0.42f);
            RenderSettings.ambientGroundColor = new Color(0.1f, 0.14f, 0.14f);

            GameObject lgo = new GameObject("Sun");
            Light sun = lgo.AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.color = new Color(0.72f, 0.94f, 1f);
            sun.intensity = 1.15f;
            sun.shadows = LightShadows.Soft;
            sun.shadowStrength = 0.65f;
            lgo.transform.rotation = Quaternion.Euler(52f, -34f, 0f);

            world = Art.Empty(null, Vector3.zero, "World").transform;
            ocean = new Ocean();
            ocean.Build(world, sun);

            GameObject sgo = new GameObject("Shark");
            shark = sgo.AddComponent<Shark>();
            shark.Build(world);
            shark.transform.position = new Vector3(0f, 7.5f, 0f);

            fx = gameObject.AddComponent<Fx>();
            fx.Setup(world);

            sfx = gameObject.AddComponent<Sfx>();
            sfx.Setup();

            hud = gameObject.AddComponent<Hud>();

            best = PlayerPrefs.GetInt("firtuzam.best", 0);
            camPos = new Vector3(0f, 10f, -12f);
            camRot = Quaternion.Euler(10f, 0f, 0f);
        }

        public void Click()
        {
            if (sfx != null) sfx.PlayClick();
        }

        public void EnterMenu()
        {
            phase = Phase.Menu;
            newBest = false;
            overTitle = "";
            shark.ResetAt(new Vector3(0f, 7.5f, 0f), 0f);
            ClearEntities();
            RespawnAll();
            score = 0;
            lives = Cfg.MaxLives;
            meal = Cfg.MealTime;
            elapsed = 0f;
            combo = 0;
            comboTimer = 0f;
            goldenTimer = 6f;
            camShake = 0f;
            dashPrev = false;
            fx.ClearAll();
            ResetCamera();
        }

        public void StartGame()
        {
            phase = Phase.Play;
            newBest = false;
            overTitle = "";
            shark.ResetAt(new Vector3(0f, 7.5f, 0f), 0f);
            ClearEntities();
            RespawnAll();
            score = 0;
            lives = Cfg.MaxLives;
            meal = Cfg.MealTime;
            elapsed = 0f;
            combo = 0;
            comboTimer = 0f;
            goldenTimer = 9f;
            camShake = 0f;
            dashPrev = false;
            fx.ClearAll();
            ResetCamera();
            sfx.PlayStart();
        }

        public void TogglePause()
        {
            if (phase == Phase.Play) phase = Phase.Paused;
            else if (phase == Phase.Paused) phase = Phase.Play;
            dashPrev = false;
        }

        void GameOver(string title)
        {
            if (phase == Phase.Over) return;
            phase = Phase.Over;
            overTitle = title;
            if (score > best)
            {
                best = score;
                newBest = true;
                PlayerPrefs.SetInt("firtuzam.best", best);
                PlayerPrefs.Save();
            }
            sfx.PlayOver();
            camShake = 0.55f;
        }

        void ClearEntities()
        {
            for (int i = 0; i < fishes.Count; i++) if (fishes[i].t != null) Destroy(fishes[i].t.gameObject);
            for (int i = 0; i < crabs.Count; i++) if (crabs[i].t != null) Destroy(crabs[i].t.gameObject);
            for (int i = 0; i < mines.Count; i++) if (mines[i].t != null) Destroy(mines[i].t.gameObject);
            for (int i = 0; i < jellies.Count; i++) if (jellies[i].t != null) Destroy(jellies[i].t.gameObject);
            fishes.Clear();
            crabs.Clear();
            mines.Clear();
            jellies.Clear();
        }

        void RespawnAll()
        {
            for (int i = 0; i < Cfg.TargetFish; i++) SpawnFish(false);
            for (int i = 0; i < Cfg.TargetCrabs; i++) SpawnCrab();
            for (int i = 0; i < Cfg.HazardsStart; i++) SpawnHazard();
        }

        void ResetCamera()
        {
            Transform st = shark.transform;
            camPos = st.position + st.rotation * new Vector3(0f, 2.7f, -8.4f);
            camPos.y = Mathf.Max(camPos.y, 1.3f);
            Vector3 look = st.position + st.forward * 4.5f + Vector3.up * 0.7f;
            camRot = Quaternion.LookRotation(look - camPos, Vector3.up);
            cam.transform.position = camPos;
            cam.transform.rotation = camRot;
        }

        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            float time = Time.time;
            if (ocean != null) ocean.UpdateAmbient(dt, time);
            if (fx != null) fx.UpdateFx(dt);

            if (phase == Phase.Play && (Input.GetKeyDown(KeyCode.Escape) || Input.GetKeyDown(KeyCode.P)))
                TogglePause();

            if (phase == Phase.Paused) return;

            float turn = 0f;
            float pitchIn = 0f;
            bool dashDown = false;
            if (phase == Phase.Play)
            {
                if (Input.GetKey(KeyCode.A) || Input.GetKey(KeyCode.LeftArrow) || hud.holdLeft) turn -= 1f;
                if (Input.GetKey(KeyCode.D) || Input.GetKey(KeyCode.RightArrow) || hud.holdRight) turn += 1f;
                if (Input.GetKey(KeyCode.W) || Input.GetKey(KeyCode.UpArrow) || hud.holdUp) pitchIn += 1f;
                if (Input.GetKey(KeyCode.S) || Input.GetKey(KeyCode.DownArrow) || hud.holdDown) pitchIn -= 1f;
                bool dashHeld = Input.GetKey(KeyCode.Space) || hud.holdDash;
                dashDown = dashHeld && !dashPrev;
                dashPrev = dashHeld;
            }
            else
            {
                dashPrev = false;
                if (phase == Phase.Menu)
                {
                    turn = 0.42f + Mathf.Sin(time * 0.23f) * 0.12f;
                    pitchIn = Mathf.Cos(time * 0.31f) * 0.085f;
                }
                else
                {
                    turn = 0.44f;
                    pitchIn = Mathf.Cos(time * 0.31f) * 0.085f;
                }
            }

            bool wasDashing = shark.Dashing;
            shark.UpdateShark(dt, turn, pitchIn, dashDown);
            if (phase == Phase.Play && shark.Dashing && !wasDashing)
            {
                sfx.PlayDash();
                camShake = Mathf.Max(camShake, 0.22f);
                trailAcc = 0f;
            }

            if (phase == Phase.Play)
            {
                if (shark.Dashing)
                {
                    trailAcc += dt;
                    while (trailAcc > 0.028f)
                    {
                        trailAcc -= 0.028f;
                        fx.Trail(shark.transform.position - shark.transform.forward * 2f, new Color(0.45f, 0.9f, 1f), 0.55f);
                    }
                }
                UpdatePlay(dt, time);
            }
            else
            {
                UpdateEntities(dt, time);
            }
        }

        void LateUpdate()
        {
            if (cam == null || shark == null) return;
            if (phase == Phase.Paused) return;
            float dt = Mathf.Min(Time.unscaledDeltaTime, 0.05f);
            Transform st = shark.transform;
            Vector3 want = st.position + st.rotation * new Vector3(0f, 2.7f, -8.4f);
            want.y = Mathf.Max(want.y, 1.3f);
            camPos = Vector3.Lerp(camPos, want, 1f - Mathf.Exp(-5.5f * dt));
            Vector3 look = st.position + st.forward * 4.5f + Vector3.up * 0.7f;
            Quaternion wantRot = Quaternion.LookRotation(look - camPos, Vector3.up);
            camRot = Quaternion.Slerp(camRot, wantRot, 1f - Mathf.Exp(-7f * dt));
            camShake = Mathf.Max(0f, camShake - dt * 2.2f);
            Vector3 shake = Random.insideUnitSphere * (camShake * 0.35f);
            cam.transform.position = camPos + shake;
            cam.transform.rotation = camRot;
            float wantFov = shark.Dashing ? 69f : 62f;
            cam.fieldOfView = Mathf.Lerp(cam.fieldOfView, wantFov, 1f - Mathf.Exp(-8f * dt));
        }
    }

    /// Creates the game object automatically when any scene starts.
    public static class Boot
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Init()
        {
            if (Game.I != null) return;
            GameObject go = new GameObject("Firtuzam");
            Object.DontDestroyOnLoad(go);
            go.AddComponent<Game>();
        }
    }
}
