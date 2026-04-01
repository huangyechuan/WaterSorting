import { Tween } from 'cc';

/**
 * 通用工具类
 */
export default class Utils {

    /**
     * 深拷贝（递归拷贝数组与普通对象）
     * @param source 需要拷贝的对象
     * @returns 深拷贝后的新对象
     */
    public static deepClone<T>(source: T): T {
        if (source === null || source === undefined) {
            return source;
        }
        if (typeof source !== 'object') {
            return source;
        }
        if (Array.isArray(source)) {
            return (source.map((item) => this.deepClone(item)) as unknown) as T;
        }

        const result: any = {};
        for (const key in source as any) {
            const val = (source as any)[key];
            result[key] = typeof val === 'object' ? this.deepClone(val) : val;
        }
        return result as T;
    }

    /**
     * 等待 Tween 播放完成
     * @param tween 目标 Tween
     * @returns Promise，在 Tween 结束时 resolve
     */
    public static waitForTweenComplete(tween: Tween): Promise<void> {
        return new Promise<void>(resolve => tween.call(resolve).start());
    }
}
