import Setting from './common/Setting';
import ResLoader from './common/ResLoader';

export interface GameDataItem {
    /** 当前关卡索引（从0开始，对应 resources/data/level_1.json） */
    level: number;
    /** 计时/耗时（单位由业务侧定义） */
    time: number;
    /** 步数（单位由业务侧定义） */
    step: number;
    /** 关卡宽度（单位由业务侧定义） */
    width: number;
    /** 关卡高度（单位由业务侧定义） */
    height: number;
}

export default class GameData {
    private static readonly STORAGE_KEY = 'GameData';

    /** 当前存档数据 */
    public info: GameDataItem;

    public constructor() {
        this.info = GameData.loadInfo();
    }

    private static loadInfo(): GameDataItem {
        const current = Setting.getJson(GameData.STORAGE_KEY) as GameDataItem;
        if (current) {
            return current;
        }

        return GameData.createDefaultInfo();
    }

    private static createDefaultInfo(): GameDataItem {
        return { level: 0, time: 1000, step: 2, width: 2, height: 2 };
    }

    /** 重置存档到默认值 */
    public reset() {
        this.info = GameData.createDefaultInfo();
        this.save();
    }

    /** 按当前关卡加载关卡数据 */
    public getData() {
        return ResLoader.loadJsonFromBundle('resources', `data/level_${this.info.level + 1}`);
    }

    /** 保存当前存档 */
    public save() {
        Setting.setJson(GameData.STORAGE_KEY, this.info);
    }
}
