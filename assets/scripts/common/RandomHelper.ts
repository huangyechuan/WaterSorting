/**
 * 随机工具类
 *
 * 约定：
 * - randomInt(minInclusive, maxExclusive) 的区间为 [minInclusive, maxExclusive)
 * - 传入空数组时，不抛异常，返回 undefined
 */
export default class RandomHelper {

    /**
     * 获取区间 [minInclusive, maxExclusive) 内的随机整数
     * @param minInclusive 最小值（包含）
     * @param maxExclusive 最大值（不包含）
     */
    public static randomInt(minInclusive: number, maxExclusive: number): number {
        if (maxExclusive <= minInclusive) {
            return minInclusive;
        }
        return Math.floor(Math.random() * (maxExclusive - minInclusive) + minInclusive);
    }

    /**
     * 从数组随机取一个元素
     * @param arr 目标数组
     * @param remove 是否从原数组移除该元素
     * @returns 取到的元素；数组为空时返回 undefined
     */
    public static pickOne<T>(arr: T[], remove: boolean = false): T | undefined {
        const len = arr.length;
        if (len <= 0) {
            return;
        }
        const idx = this.randomInt(0, len);
        if (remove) {
            return arr.splice(idx, 1)[0];
        }
        return arr[idx];
    }

    /**
     * 原地打乱数组（Fisher–Yates 洗牌）
     * @param arr 目标数组（会被原地修改）
     */
    public static shuffleInPlace<T>(arr: T[]): void {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = this.randomInt(0, i + 1);
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
    }

    /**
     * @deprecated 请使用 randomInt(minInclusive, maxExclusive)
     */
    public static intNum(start: number, end: number): number {
        return this.randomInt(start, end);
    }

    /**
     * @deprecated 请使用 pickOne(arr, remove)
     * @returns rm=false 时返回元素；rm=true 时返回 splice 的结果数组（与历史行为一致）
     */
    public static one<T>(arr: T[], rm: false): T | undefined;
    public static one<T>(arr: T[], rm: true): T[] | undefined;
    public static one<T>(arr: T[], rm: boolean = false): T | T[] | undefined {
        const len = arr.length;
        if (len <= 0) {
            return;
        }
        if (rm) {
            return arr.splice(this.randomInt(0, len), 1);
        }
        return arr[this.randomInt(0, len)];
    }

    /**
     * @deprecated 请使用 shuffleInPlace(arr)
     */
    public static sort<T>(arr: T[]): void {
        this.shuffleInPlace(arr);
    }
}
