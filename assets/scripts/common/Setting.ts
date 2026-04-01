
import { sys } from 'cc';

/**
 * 本地设置读写（基于 sys.localStorage 的轻量封装）
 */
export default class Setting {

    /**
     * 读取字符串设置
     * @param key 存储键
     * @param defaultValue 未读到值时返回的默认值
     */
    public static getString(key: string, defaultValue: string = null): string {
        const item: string = sys.localStorage.getItem(key);
        if (!item) {
            return defaultValue;
        }
        return item;
    }

    /**
     * 写入字符串设置
     * @param key 存储键
     * @param value 存储值；为 null/undefined/空字符串时会写入空字符串（保持历史行为）
     */
    public static setString(key: string, value: string): void {
        if (!value) {
            value = "";
        }
        sys.localStorage.setItem(key, value);
    }

    /**
     * 读取 JSON 设置
     * @param key 存储键
     * @param defaultValue 未读到值或解析失败时返回的默认值
     */
    public static getJson<T = any>(key: string, defaultValue: T = null): T {
        const item: string = this.getString(key);
        if (!item) {
            return defaultValue;
        }
        try {
            return JSON.parse(item) as T;
        } catch (e) {
        }
        return defaultValue;
    }

    /**
     * 写入 JSON 设置
     * @param key 存储键
     * @param value 任意可 JSON 序列化的值
     */
    public static setJson(key: string, value: any): void {
        const item: string = JSON.stringify(value);
        this.setString(key, item);
    }
}
