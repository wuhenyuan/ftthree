"""
叶片贴图 Alpha Bleeding 处理脚本

这个脚本会：
1. 读取所有 PNG 叶片贴图
2. 将透明区域的颜色填充为周围不透明像素的平均颜色
3. 保留原始 alpha 通道不变
4. 备份原始文件到 _original 文件夹
5. 保存处理后的文件

使用方法：
    python fix_alpha_bleeding.py
"""

import os
from PIL import Image
import numpy as np
from pathlib import Path

def alpha_bleed(image_array, iterations=8):
    """
    对图像进行 alpha bleeding 处理
    
    参数:
        image_array: RGBA 格式的 numpy 数组
        iterations: 扩散迭代次数，越大效果越好但处理越慢
    
    返回:
        处理后的 RGBA numpy 数组
    """
    height, width = image_array.shape[:2]
    
    # 分离 RGB 和 Alpha 通道
    rgb = image_array[:, :, :3].astype(np.float32)
    alpha = image_array[:, :, 3].astype(np.float32)
    
    # 创建不透明像素的掩码（alpha > 10）
    opaque_mask = alpha > 10
    
    print(f"  - 图像尺寸: {width}x{height}")
    print(f"  - 不透明像素: {np.sum(opaque_mask)} / {width * height}")
    
    # 迭代扩散颜色到透明区域
    for iteration in range(iterations):
        # 创建工作副本
        new_rgb = rgb.copy()
        
        # 对每个透明像素，用周围不透明像素的平均颜色填充
        for y in range(height):
            for x in range(width):
                # 跳过已经不透明的像素
                if opaque_mask[y, x]:
                    continue
                
                # 收集周围 3x3 区域内不透明像素的颜色
                colors = []
                for dy in [-1, 0, 1]:
                    for dx in [-1, 0, 1]:
                        ny, nx = y + dy, x + dx
                        # 边界检查
                        if 0 <= ny < height and 0 <= nx < width:
                            if opaque_mask[ny, nx]:
                                colors.append(rgb[ny, nx])
                
                # 如果找到不透明的邻居，用平均颜色填充
                if colors:
                    new_rgb[y, x] = np.mean(colors, axis=0)
                    # 标记这个像素为"已处理"，下一轮可以作为源
                    opaque_mask[y, x] = True
        
        rgb = new_rgb
        
        if (iteration + 1) % 2 == 0:
            print(f"  - 完成迭代 {iteration + 1}/{iterations}")
    
    # 合并 RGB 和原始 Alpha
    result = np.zeros_like(image_array)
    result[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    result[:, :, 3] = image_array[:, :, 3]  # 保持原始 alpha
    
    return result

def process_image(input_path, output_path, iterations=8):
    """
    处理单个图像文件
    
    参数:
        input_path: 输入文件路径
        output_path: 输出文件路径
        iterations: 扩散迭代次数
    """
    print(f"\n处理: {input_path.name}")
    
    # 读取图像
    img = Image.open(input_path)
    
    # 确保是 RGBA 模式
    if img.mode != 'RGBA':
        print(f"  ⚠️  图像不是 RGBA 模式 ({img.mode})，跳过")
        return False
    
    # 转换为 numpy 数组
    img_array = np.array(img)
    
    # 执行 alpha bleeding
    processed_array = alpha_bleed(img_array, iterations)
    
    # 转换回 PIL Image
    processed_img = Image.fromarray(processed_array, 'RGBA')
    
    # 保存
    processed_img.save(output_path, 'PNG', optimize=True)
    print(f"  ✅ 已保存到: {output_path.name}")
    
    return True

def main():
    """主函数"""
    # 获取脚本所在目录
    script_dir = Path(__file__).parent
    
    print("=" * 60)
    print("叶片贴图 Alpha Bleeding 处理工具")
    print("=" * 60)
    
    # 查找所有 PNG 文件
    png_files = list(script_dir.glob("*.png"))
    
    if not png_files:
        print("\n❌ 未找到任何 PNG 文件")
        return
    
    print(f"\n找到 {len(png_files)} 个 PNG 文件:")
    for f in png_files:
        print(f"  - {f.name}")
    
    # 创建备份目录
    backup_dir = script_dir / "_original"
    backup_dir.mkdir(exist_ok=True)
    print(f"\n备份目录: {backup_dir}")
    
    # 询问迭代次数
    print("\n扩散迭代次数建议:")
    print("  - 6-8 次: 适合大多数情况（推荐）")
    print("  - 10-12 次: 更彻底，但处理时间更长")
    
    try:
        iterations = int(input("\n请输入迭代次数 [默认: 8]: ") or "8")
    except ValueError:
        iterations = 8
    
    print(f"\n使用迭代次数: {iterations}")
    
    # 处理每个文件
    processed_count = 0
    for png_file in png_files:
        # 跳过备份文件
        if png_file.parent.name == "_original":
            continue
        
        # 备份原始文件
        backup_path = backup_dir / png_file.name
        if not backup_path.exists():
            import shutil
            shutil.copy2(png_file, backup_path)
            print(f"\n✅ 已备份: {png_file.name} -> _original/{png_file.name}")
        else:
            print(f"\n⚠️  备份已存在，跳过备份: {png_file.name}")
        
        # 处理图像
        if process_image(png_file, png_file, iterations):
            processed_count += 1
    
    # 完成
    print("\n" + "=" * 60)
    print(f"✅ 处理完成！共处理 {processed_count} 个文件")
    print(f"📁 原始文件已备份到: {backup_dir}")
    print("=" * 60)
    print("\n提示:")
    print("  - 如果效果不理想，可以从 _original 文件夹恢复原始文件")
    print("  - 然后调整迭代次数重新运行脚本")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n❌ 用户中断")
    except Exception as e:
        print(f"\n\n❌ 错误: {e}")
        import traceback
        traceback.print_exc()

