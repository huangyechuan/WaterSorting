import GameData from './GameData';

export type GlassDataItem = {
    /** 玻璃瓶在关卡中的位置（用于摆放与排序） */
    pos: { x: number; y: number };
    /** 从下到上每一层的水颜色（数值对应 WaterColor） */
    layers: number[];
    /** 顶部隐藏层数量（用于“遮挡/解锁”玩法） */
    hidden: number;
    /** 关卡编辑数据：是否为广告/占位瓶（业务可选字段） */
    ad?: boolean;
    /** 关卡编辑数据：记录颜色层数等统计信息（业务可选字段） */
    colorCnt?: number;
};

export type LevelDataItem = {
    /** 当前关卡中的所有玻璃瓶数据 */
    glasses: GlassDataItem[];
};

export default class GameLevel {
    /** 调试开关（仅用于开发期快速定位问题） */
    public static isDebug = false;

    /** 当前关卡的玻璃瓶列表 */
    public glasses: GlassDataItem[] = [];

    /** 游戏存档/进度数据（用于读取当前关卡号、保存关卡号等） */
    public gameData: GameData;

    /** 绑定游戏存档数据 */
    public bindGameData(gameData: GameData) {
        this.gameData = gameData;
    }

    /** 按当前关卡号加载关卡数据并刷新玻璃瓶列表 */
    public async load() {
        const data = await this.gameData.getData().catch(() => null);
        if (data) {
            this.applyLevelData(data as LevelDataItem);
        }
    }

    /** 切换到上一关卡并保存 */
    public prevLevel() {
        if (this.gameData.info.level <= 0) {
            return;
        }
        this.gameData.info.level--;
        this.gameData.save();
    }

    /** 切换到下一关卡并保存 */
    public nextLevel() {
        this.gameData.info.level++;
        this.gameData.save();
    }

    /** 应用关卡数据并做必要的排序整理 */
    public applyLevelData(data: LevelDataItem) {
        this.glasses = data.glasses;
        this.glasses.sort((a, b) => b.pos.y - a.pos.y);
    }
}
