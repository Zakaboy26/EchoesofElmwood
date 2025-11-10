const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../../server'); 

describe('Server Logging', () => {
    const logFilePath = path.join(__dirname, 'access.log');

    beforeAll(() => {
        if (fs.existsSync(logFilePath)) {
            fs.unlinkSync(logFilePath);
        }
    });

    test('should create an access log file', async () => {
        // Given:No access log file exists
        // When: a request is made to the /health endpoint
        await request(app).get('/health');
        
        // Then: The access log file should be created
        expect(fs.existsSync(logFilePath)).toBe(true);
    });

    test('should log access details to the access log file', async () => {
        // Given: An access log file exists
        await request(app).get('/health');
        
        // When: A request is made to the /health endpoint
        const logContent = fs.readFileSync(logFilePath, 'utf-8');
        
        // Then: The access log file should contain the request details
        expect(logContent).toContain('GET /health');
    });

    test('should log multiple requests to the access log file', async () => {
        // Given: An access log file exists
        await request(app).get('/health');
        await request(app).get('/readiness');
        
        // When: Multiple request are made to the server
        const logContent = fs.readFileSync(logFilePath, 'utf-8');
        
        // Then:The access log file should contain details of all requests.
        expect(logContent).toContain('GET /health');
        expect(logContent).toContain('GET /readiness');
    });
});