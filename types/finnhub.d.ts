declare module 'finnhub' {
    export class ApiClient {
        authentications: {
            'api_key': {
                apiKey: string;
            }
        }
    }
    export class DefaultApi {
        constructor(apiClient: ApiClient);
        quote(symbol: string, callback: (error: any, data: any, response: any) => void): void;
        companyProfile2(params: { symbol: string }, callback: (error: any, data: any, response: any) => void): void;
        stockCandles(symbol: string, resolution: string, from: number, to: number, callback: (error: any, data: any, response: any) => void): void;
        companyNews(symbol: string, from: string, to: string, callback: (error: any, data: any, response: any) => void): void;
    }
}
