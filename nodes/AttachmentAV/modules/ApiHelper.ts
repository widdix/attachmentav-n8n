import type { IDataObject, IExecuteFunctions, IHttpRequestMethods, IHttpRequestOptions } from 'n8n-workflow';

export class ApiHelper {
    constructor(private executeFunctions: IExecuteFunctions) { }

    async makeRequest(
        method: IHttpRequestMethods,
        endpoint: string,
        options: Omit<IHttpRequestOptions, 'method' | 'url'> = {},
    ): Promise<IDataObject> {
        const requestOptions: IHttpRequestOptions = {
            method,
            url: `https://eu.developer.attachmentav.com/v1${endpoint}`,
            ...options,
            headers: {
                ...options.headers,
                'x-app': 'attachmentav-n8n',
            },
        };

        return this.executeFunctions.helpers.httpRequestWithAuthentication.call(
            this.executeFunctions,
            'attachmentAVApi',
            requestOptions
        );
    }
}
