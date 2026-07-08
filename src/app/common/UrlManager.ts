import { ServerManager } from "./ServerManager";

export class UrlManager {

    private static _serverBaseUrl: string | null = null;

    static getUrl(apiServerEnum: number, url: string) {
        this._serverBaseUrl = ServerManager.getServerUrl(apiServerEnum);
        if (url !== '')
            return this._serverBaseUrl + this.manageUrl(url, null);
        else return this._serverBaseUrl;
    }

    static getUrlWithId(apiServerEnum: number, url: string, id: any) {
        this._serverBaseUrl = ServerManager.getServerUrl(apiServerEnum);
        if (url !== '')
            return this._serverBaseUrl + this.manageUrl(url, id);
        else return this._serverBaseUrl;
    }    
    private static manageUrl(url: string, id: any = null) {
        if (url.startsWith('/'))
            url = url.substring(1, url.length);

        if (url.endsWith('/'))
            if (id === null)
                url = url.substring(0, url.length - 2);

        if (!url.endsWith('/') && id !== null && id !== '')
            url = url + "/" + id;
            
        console.log(url);
        return url;
    }
}