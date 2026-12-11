/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom/jest-globals';
import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import ForrigeSøknadVarsel from './ForrigeSøknadVarsel';

describe('ForrigeSøknadVarsel', () => {
    test('viser advarsel når ingen svar er endret', () => {
        render(<ForrigeSøknadVarsel mottatt="2026-04-01T10:15:00" ingenEndringer harEndringer={false} />);

        expect(screen.getByRole('heading', { name: /Du har ikke endret noen svar/ })).toBeInTheDocument();
    });

    test('viser infokort når minst ett svar er endret', () => {
        render(<ForrigeSøknadVarsel mottatt="2026-04-01T10:15:00" ingenEndringer={false} harEndringer />);

        expect(screen.getByText(/Svar som er endret siden søknaden vi mottok/)).toBeInTheDocument();
    });

    test('viser ingenting når verken advarsel eller endringsinfo gjelder', () => {
        const { container } = render(
            <ForrigeSøknadVarsel mottatt="2026-04-01T10:15:00" ingenEndringer={false} harEndringer={false} />,
        );

        expect(container).toBeEmptyDOMElement();
    });
});
