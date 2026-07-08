import { HttpHeaders } from "@angular/common/http";
import { LocalStorageService } from "../shared/local-storage.service";

export class ErpInterceptor {

    addAuthHeader() {
        return new HttpHeaders({
            'authorization': 'Bearer ' + LocalStorageService.getToken() as string
        });
    }

    addAllowAllOriginHeader() {
        return new HttpHeaders({
            'Origin': '*',
            'Access-Control-Request-Methods': '*',
            'Access-Control-Request-Headers': '*'
        });
    }

    addCompleteHeader() {
        return new HttpHeaders({
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Request-Methods': '*',
            // 'Access-Control-Request-Headers': '*',
            'authorization': 'Bearer ' + LocalStorageService.getToken() as string
        })
    }

    addCompleteWithoutTokenHeader() {
        return new HttpHeaders({
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Request-Methods': '*'
            // 'Access-Control-Request-Headers': '*'
        })
    }

    static InterceptCredentials = {
        withCredentials: true
    };
}
