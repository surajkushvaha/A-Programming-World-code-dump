import { Logger, LoggerOptions } from 'colored-beautiful-logger';

const loggerOptions: LoggerOptions = {
  saveLogFile: true,
  printTimestamp: true,
  printLabelName: true,
  printCallerFunctionLocation: true,
  logRotationInterval: 24 * 60 * 60 * 1000,
  customLabels: [
    { color: 'BLUE', label: 'info' },
    { color: 'GREEN', label: 'success' },
    { color: 'RED', label: 'error' },
    { color: 'YELLOW', label: 'warning' },
    { color: { ansiCode: '\x1b[38;5;13m' }, label: 'notify' },
  ],
};
const { logger } = new Logger(loggerOptions);

export default logger;
