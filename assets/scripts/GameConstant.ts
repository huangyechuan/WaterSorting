/**
 * 游戏常量：水颜色相关定义
 *
 * 说明：
 * - 颜色字符串使用十六进制表示：#RRGGBB 或 #RRGGBBAA
 * - base：水体主体颜色
 * - surface：水面高光/浅色层颜色
 */

export const enum WaterColor {
    /** 无颜色（透明） */
    None = 0,
    /** 红 */
    Red,
    /** 橙 */
    Orange,
    /** 黄 */
    Yellow,
    /** 绿 */
    Green,
    /** 青 */
    Cya,
    /** 蓝 */
    Blue,
    /** 紫 */
    Purple,
    /** 银 */
    Silver,
    /** 金 */
    Gold,
    /** 灰 */
    Gray,
    /** 粉 */
    Pink,
    /** 黑 */
    Black,
    /** 枚举数量（哨兵值，不应作为实际颜色使用） */
    Count,
}

interface WaterColorSet {
    base: string;
    surface: string;
}

export const WaterColors: Record<WaterColor, WaterColorSet> = {
    [WaterColor.None]: { base: '#00000000', surface: '#00000000' },
    [WaterColor.Red]: { base: '#FF0000', surface: '#FF6464' },
    [WaterColor.Orange]: { base: '#FF7F00', surface: '#FFAF5F' },
    [WaterColor.Yellow]: { base: '#EBEB00', surface: '#FFFF69' },
    [WaterColor.Green]: { base: '#00EE00', surface: '#00FF00' },
    [WaterColor.Cya]: { base: '#00E7E7', surface: '#00FFFF' },
    [WaterColor.Blue]: { base: '#0085FF', surface: '#359EFF' },
    [WaterColor.Purple]: { base: '#800080', surface: '#B900B9' },
    [WaterColor.Silver]: { base: '#C0C0C0', surface: '#E2E2E2' },
    [WaterColor.Gold]: { base: '#FFD700', surface: '#DFBC00' },
    [WaterColor.Gray]: { base: '#808080', surface: '#AAAAAA' },
    [WaterColor.Pink]: { base: '#FF7E94', surface: '#FFC0CB' },
    [WaterColor.Black]: { base: '#000000FF', surface: '#000000FF' },
    [WaterColor.Count]: { base: '#FFFFFFFF', surface: '#FFFFFFFF' },
};
