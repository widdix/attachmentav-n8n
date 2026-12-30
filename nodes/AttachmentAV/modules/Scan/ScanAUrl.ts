import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import type { ApiHelper } from '../ApiHelper';

export async function executeScanAUrl(
    executeFunctions: IExecuteFunctions,
    apiHelper: ApiHelper,
    itemIndex: number
): Promise<INodeExecutionData> {
    const url = executeFunctions.getNodeParameter('url', itemIndex) as string;

    const response = await apiHelper.makeRequest('POST', '/scan/sync/download', {
        body: {
            download_url: url,
        },
        json: true,
    });

    return {
        json: response,
        pairedItem: { item: itemIndex },
    };
}
