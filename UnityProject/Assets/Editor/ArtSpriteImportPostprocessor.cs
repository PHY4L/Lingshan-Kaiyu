#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

namespace JadeIncremental.Editor
{
    /// <summary>
    /// v2 像素风自动导入器：将 Resources/Art 下所有 PNG 设为 Point 无滤波硬像素 Sprite，保持边缘锐利不发糊。
    /// </summary>
    public class ArtSpriteImportPostprocessor : AssetPostprocessor
    {
        private void OnPreprocessTexture()
        {
            if (!assetPath.Contains("Resources/Art/")) return;

            var importer = (TextureImporter)assetImporter;
            importer.textureType = TextureImporterType.Sprite;
            importer.spriteImportMode = SpriteImportMode.Single;
            importer.mipmapEnabled = false;
            importer.alphaIsTransparency = true;
            importer.filterMode = FilterMode.Point;
            importer.textureCompression = TextureImporterCompression.Uncompressed;

            var settings = new TextureImporterSettings();
            importer.ReadTextureSettings(settings);
            settings.spriteMeshType = SpriteMeshType.FullRect;
            importer.SetTextureSettings(settings);
        }
    }
}
#endif
