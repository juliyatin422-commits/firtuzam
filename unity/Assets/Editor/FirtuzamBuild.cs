using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Firtuzam.EditorTools
{
    /// One-click builds from the Unity menu: Firtuzam > Build ...
    /// Also callable from the command line:
    ///   Unity -batchmode -quit -projectPath unity -executeMethod Firtuzam.EditorTools.FirtuzamBuild.BuildWindows
    public static class FirtuzamBuild
    {
        const string SceneDir = "Assets/Scenes";
        const string ScenePath = "Assets/Scenes/Main.unity";

        static void EnsureScene()
        {
            if (!File.Exists(ScenePath))
            {
                Directory.CreateDirectory(SceneDir);
                var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
                EditorSceneManager.SaveScene(scene, ScenePath);
                AssetDatabase.Refresh();
            }
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
        }

        static void Build(BuildTarget target, string path)
        {
            EnsureScene();
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            BuildPlayerOptions opts = new BuildPlayerOptions();
            opts.scenes = new[] { ScenePath };
            opts.locationPathName = path;
            opts.target = target;
            opts.options = BuildOptions.None;
            BuildReport report = BuildPipeline.BuildPlayer(opts);
            Debug.Log("[Firtuzam] Build " + target + ": " + report.summary.result
                + ", size " + (report.summary.totalSize / (1024f * 1024f)).ToString("0.0") + " MB -> " + path);
            if (report.summary.result != BuildResult.Succeeded && Application.isBatchMode)
                EditorApplication.Exit(1);
        }

        [MenuItem("Firtuzam/Build Windows 64-bit")]
        public static void BuildWindows()
        {
            Build(BuildTarget.StandaloneWindows64, "Build/Windows/Firtuzam.exe");
        }

        /// IL2CPP builds are larger (usually 60 MB or more) and need the IL2CPP build module.
        [MenuItem("Firtuzam/Build Windows 64-bit (IL2CPP, 60+ MB)")]
        public static void BuildWindowsIl2cpp()
        {
            PlayerSettings.SetScriptingBackend(BuildTargetGroup.Standalone, ScriptingImplementation.IL2CPP);
            Build(BuildTarget.StandaloneWindows64, "Build/Windows-IL2CPP/Firtuzam.exe");
        }

        [MenuItem("Firtuzam/Build Linux 64-bit")]
        public static void BuildLinux()
        {
            Build(BuildTarget.StandaloneLinux64, "Build/Linux/Firtuzam.x86_64");
        }

        [MenuItem("Firtuzam/Build WebGL")]
        public static void BuildWebGL()
        {
            Build(BuildTarget.WebGL, "Build/WebGL");
        }
    }
}
