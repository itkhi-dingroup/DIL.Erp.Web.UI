export class ServerManager {
    //Production Environment
    private static _sapServerBaseUrl: string = "http://192.168.250.16:50001/b1s/v1/";
    //private static _dilServerBaseUrl: string = "http://192.168.0.12:81/api/";    
    private static _dilServerBaseUrl: string = "http://localhost:38496/api/";
    //private static _dilServerBaseUrl: string = "http://192.168.250.16:81/api/";
    private static _fileServer: string = "https://localhost:44350/api/";

    static DIL: number = 0;
    static SAP: number = 1;
    static FS: number = 2;

    static getServerUrl(apiServerEnum: number) {
        if (apiServerEnum === this.DIL)
            return this._dilServerBaseUrl;
        else if (apiServerEnum === this.SAP)
            return this._sapServerBaseUrl;
        return this._fileServer;
    }
}