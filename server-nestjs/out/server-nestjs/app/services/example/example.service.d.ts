import { Message } from '@common/message';
import { Logger } from '@nestjs/common';
export declare class ExampleService {
    private readonly logger;
    private clientMessages;
    constructor(logger: Logger);
    about(): Message;
    helloWorld(): Message;
    storeMessage(message: Message): void;
    getAllMessages(): Message[];
}
