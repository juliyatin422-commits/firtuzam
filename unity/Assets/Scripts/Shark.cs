using System.Collections.Generic;
using UnityEngine;

namespace Firtuzam
{
    /// The armoured shark: procedural model, movement, dash and hit feedback.
    public partial class Shark : MonoBehaviour
    {
        public float yaw;
        public float pitch;
        public float roll;
        public float speed = 9.8f;
        public float dashT;
        public float dashCd;
        public float invulnT;
        public float hurtT;

        float tailPhase;
        float jawT;
        Transform model;
        Transform tailPivot;
        Transform jaw;
        Transform finL;
        Transform finR;
        Quaternion finLBase = Quaternion.identity;
        Quaternion finRBase = Quaternion.identity;
        readonly List<Renderer> rends = new List<Renderer>();
        Material bodyMat;
        Material plateMat;

        public bool Dashing { get { return dashT > 0f; } }
        public bool Invulnerable { get { return invulnT > 0f; } }
        public float DashReady { get { return Mathf.Clamp01(1f - dashCd / Cfg.DashCooldown); } }

        public void ResetAt(Vector3 pos, float yawDeg)
        {
            transform.position = pos;
            yaw = yawDeg;
            pitch = 0f;
            roll = 0f;
            speed = 9.8f;
            dashT = 0f;
            dashCd = 0f;
            invulnT = 0f;
            hurtT = 0f;
            jawT = 0f;
            transform.rotation = Quaternion.Euler(0f, yaw, 0f);
            if (model != null) model.localPosition = Vector3.zero;
            if (tailPivot != null) tailPivot.localRotation = Quaternion.identity;
            if (jaw != null) jaw.localRotation = Quaternion.identity;
            for (int i = 0; i < rends.Count; i++) rends[i].enabled = true;
            if (bodyMat != null) bodyMat.SetColor("_EmissionColor", Color.black);
            if (plateMat != null) plateMat.SetColor("_EmissionColor", Color.black);
        }

        public void Chomp()
        {
            jawT = 0.22f;
        }

        public void Hurt()
        {
            hurtT = 0.55f;
            invulnT = 1.9f;
        }

        public void UpdateShark(float dt, float turn, float pitchIn, bool dashPressed)
        {
            tailPhase += dt * (dashT > 0f ? 15f : 8f + Mathf.Abs(turn) * 3f);
            yaw += turn * 96f * dt;
            pitch += pitchIn * 70f * dt;
            pitch = Mathf.Clamp(pitch, -36f, 36f);

            if (dashPressed && dashCd <= 0f)
            {
                dashT = Cfg.DashTime;
                dashCd = Cfg.DashCooldown;
            }
            if (dashT > 0f) dashT -= dt;
            if (dashCd > 0f) dashCd -= dt;
            if (invulnT > 0f) invulnT -= dt;
            if (hurtT > 0f) hurtT -= dt;

            float targetSpeed = dashT > 0f ? 23f : 9.8f;
            speed = Mathf.MoveTowards(speed, targetSpeed, dt * (dashT > 0f ? 90f : 24f));
            roll = Mathf.Lerp(roll, -turn * 18f, 1f - Mathf.Exp(-6f * dt));

            transform.rotation = Quaternion.Euler(-pitch, yaw, roll);
            Vector3 p = transform.position + transform.forward * speed * dt;
            p.x = Mathf.Clamp(p.x, -Cfg.ArenaXZ, Cfg.ArenaXZ);
            p.y = Mathf.Clamp(p.y, Cfg.ArenaYMin, Cfg.ArenaYMax);
            p.z = Mathf.Clamp(p.z, -Cfg.ArenaXZ, Cfg.ArenaXZ);
            transform.position = p;

            // Swimming motion
            if (model != null) model.localPosition = new Vector3(0f, Mathf.Sin(tailPhase * 0.5f) * 0.05f, 0f);
            if (tailPivot != null) tailPivot.localRotation = Quaternion.Euler(0f, Mathf.Sin(tailPhase) * (dashT > 0f ? 0.55f : 0.36f), 0f);
            if (finL != null) finL.localRotation = finLBase * Quaternion.Euler(0f, 0f, Mathf.Sin(tailPhase * 0.5f) * 7f);
            if (finR != null) finR.localRotation = finRBase * Quaternion.Euler(0f, 0f, Mathf.Sin(tailPhase * 0.5f) * 7f);

            if (jaw != null)
            {
                float open = 0f;
                if (jawT > 0f)
                {
                    jawT -= dt;
                    float k = Mathf.Clamp01(1f - jawT / 0.22f);
                    open = Mathf.Sin(k * Mathf.PI) * 28f;
                }
                jaw.localRotation = Quaternion.Euler(open, 0f, 0f);
            }

            // Blink while invulnerable, flash red when hurt
            bool show = true;
            if (invulnT > 0f) show = Mathf.Sin(Time.time * 40f) > -0.2f;
            for (int i = 0; i < rends.Count; i++)
            {
                if (rends[i] != null) rends[i].enabled = show;
            }
            float kf = Mathf.Clamp01(hurtT / 0.55f);
            Color flash = new Color(1f, 0.2f, 0.12f) * (1.7f * kf);
            if (bodyMat != null) bodyMat.SetColor("_EmissionColor", flash);
            if (plateMat != null) plateMat.SetColor("_EmissionColor", flash);
        }
    }
}
