import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import type { NextApiRequest, NextApiResponse } from 'next';

const validateAuthorizationHeaderMock = jest.fn<() => Promise<void>>();
const getOnBehalfOfTokenMock = jest.fn<() => Promise<string>>();
const makeGetRequestMock = jest.fn<() => Promise<Response>>();
const makePostRequestMock = jest.fn<() => Promise<Response>>();

jest.mock('../mocks/mockedPersonalia', () => ({
    mockedBarn: [],
}));

jest.mock('../utils/authentication', () => ({
    validateAuthorizationHeader: validateAuthorizationHeaderMock,
    getOnBehalfOfToken: getOnBehalfOfTokenMock,
}));

jest.mock('../utils/http', () => ({
    makeGetRequest: makeGetRequestMock,
    makePostRequest: makePostRequestMock,
}));

let middleware: typeof import('../pages/api/[...middleware]').default;

beforeAll(async () => {
    ({ default: middleware } = await import('../pages/api/[...middleware]'));
});

function lagMockResponse() {
    const res = {
        setHeader: jest.fn(),
        status: jest.fn(),
        send: jest.fn(),
        json: jest.fn(),
    };
    res.status.mockReturnValue(res);
    return res;
}

function lagMockRequest(): NextApiRequest {
    return {
        url: '/api/soknad',
        method: 'POST',
        headers: { authorization: 'Bearer test-token' },
    } as unknown as NextApiRequest;
}

describe('middlewareLive', () => {
    beforeEach(() => {
        validateAuthorizationHeaderMock.mockResolvedValue(undefined);
        getOnBehalfOfTokenMock.mockResolvedValue('obo-token');
    });

    test.each([
        [400, 'application/json', JSON.stringify({ melding: 'Ugyldig søknad', kode: 'ugyldig_søknad' })],
        [
            409,
            'application/json; charset=UTF-8',
            JSON.stringify({ kode: 'søknad_uten_endringer', mottatt: '2025-01-01T12:00:00', melding: 'Duplikat' }),
        ],
        [500, 'application/json', JSON.stringify({ melding: 'Intern feil', kode: 'ukjent_feil' })],
    ])('videresender ikke-2xx JSON-svar uendret for status %s', async (status, contentType, body) => {
        makePostRequestMock.mockResolvedValue(new Response(body, { status, headers: { 'content-type': contentType } }));
        const res = lagMockResponse();

        await middleware(lagMockRequest(), res as unknown as NextApiResponse);

        expect(res.setHeader).toHaveBeenCalledWith('Content-Type', contentType);
        expect(res.status).toHaveBeenCalledWith(status);
        expect(res.send).toHaveBeenCalledWith(body);
        expect(res.json).not.toHaveBeenCalled();
    });

    test('pakker ikke-JSON-feilsvar inn i error-objekt', async () => {
        makePostRequestMock.mockResolvedValue(
            new Response('Bad Gateway', { status: 502, headers: { 'content-type': 'text/plain' } }),
        );
        const res = lagMockResponse();

        await middleware(lagMockRequest(), res as unknown as NextApiResponse);

        expect(res.status).toHaveBeenCalledWith(502);
        expect(res.json).toHaveBeenCalledWith({ error: 'Bad Gateway' });
        expect(res.send).not.toHaveBeenCalled();
    });

    test('bruker statusText som fallback når feilsvar har tom kropp', async () => {
        makePostRequestMock.mockResolvedValue(
            new Response('', {
                status: 503,
                statusText: 'Service Unavailable',
                headers: { 'content-type': 'application/json' },
            }),
        );
        const res = lagMockResponse();

        await middleware(lagMockRequest(), res as unknown as NextApiResponse);

        expect(res.status).toHaveBeenCalledWith(503);
        expect(res.json).toHaveBeenCalledWith({ error: 'Service Unavailable' });
        expect(res.send).not.toHaveBeenCalled();
    });
});
