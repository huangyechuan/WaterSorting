import { assetManager, JsonAsset } from 'cc';

/**
 * 资源加载工具（目前仅封装 Bundle JSON 加载）
 */
export default class ResLoader {

    /**
     * 从指定 Bundle 中加载 JSON 资源
     * @param bundleName Bundle 名称（如 'resources'）
     * @param assetPath 资源路径（不含扩展名）
     * @returns Promise，成功时 resolve 为 JSON 数据，失败时 reject 为错误信息
     */
    public static loadJsonFromBundle<T = any>(bundleName: string, assetPath: string): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            assetManager.loadBundle(bundleName, (err, bundle) => {
                if (err) {
                    reject(err.message);
                    return;
                }
                bundle.load<JsonAsset>(assetPath, (err, jsonAsset) => {
                    if (err) {
                        reject(err.message);
                        return;
                    }
                    resolve(jsonAsset.json as T);
                })
            });
        })
    }
}
