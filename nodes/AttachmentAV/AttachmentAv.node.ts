import {
    type IExecuteFunctions,
    type INodeExecutionData,
    type INodeType,
    type INodeTypeDescription,
    NodeConnectionTypes,
    NodeApiError,
    JsonObject,
    UnexpectedError,
} from 'n8n-workflow';

import { ApiHelper } from './modules/ApiHelper';
import { executeScan } from './modules/Scan/index';

export class AttachmentAv implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'AttachmentAV',
        name: 'attachmentAv',
        icon: {
            light: 'file:attachmentAV.svg',
            dark: 'file:attachmentAV.svg'
        },
        group: ['transform'],
        version: 1,
        description: 'Scan your files and attachments stored in the cloud for viruses, worms, and trojans. attachmentAV detects malware in real-time.',
        subtitle: "={{$parameter['resource'] + ': ' + $parameter['operation']}}",
        defaults: {
            name: 'AttachmentAV',
        },
        inputs: [NodeConnectionTypes.Main],
        outputs: [NodeConnectionTypes.Main],
        credentials: [
            {
                name: 'attachmentAVApi',
                required: true,
            },
        ],
        properties: [
            {
                displayName: 'Resource',
                name: 'resource',
                type: 'options',
                noDataExpression: true,
                options: [
                    {
                        name: 'Scan',
                        value: 'scan',
                    },
                ],
                default: 'scan',
            },
            // Operations for Scan Resource
            {
                displayName: 'Operation',
                name: 'operation',
                type: 'options',
                noDataExpression: true,
                displayOptions: {
                    show: {
                        resource: ['scan'],
                    },
                },
                options: [
                    {
                        name: 'Scan a File',
                        value: 'scanAFile',
                        action: 'Scan a file for viruses malware',
                    },
                    {
                        name: 'Scan a URL',
                        value: 'scanAUrl',
                        action: 'Scan a url for viruses malware',
                    },
                ],
                default: 'scanAFile',
            },
           
            // Binary Property Name for Scan a File
            {
                displayName: 'Input Binary Field',
                name: 'binaryPropertyName',
                type: 'string',
                default: 'data',
                required: true,
                displayOptions: {
                    show: {
                        resource: ['scan'],
                        operation: ['scanAFile'],
                    },
                },
                description: 'The name of the binary property containing the file to scan (max 25 MB)',
            },
            // URL Input for Scan a URL
            {
                displayName: 'URL',
                name: 'url',
                type: 'string',
                default: '',
                required: true,
                displayOptions: {
                    show: {
                        resource: ['scan'],
                        operation: ['scanAUrl'],
                    },
                },
                description: 'URL of the file to download and scan for viruses',
            },
        ],
		usableAsTool: true,
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];
        const resource = this.getNodeParameter('resource', 0) as string;
        const operation = this.getNodeParameter('operation', 0) as string;
        const apiHelper = new ApiHelper(this);

        for (let i = 0; i < items.length; i++) {
            try {
                let result: INodeExecutionData;
                if (resource === 'scan') {
                    result = await executeScan(this, apiHelper, i, operation);
                } else {
                    throw new UnexpectedError(`Unknown resource: ${resource}`);
                }
                returnData.push(result);
            } catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
                    continue;
                }
                throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
            }
        }

        return [returnData];
    }
}
