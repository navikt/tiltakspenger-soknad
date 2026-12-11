/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom/jest-globals';
import { describe, expect, test } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import Innsendingsfeil from './Innsendingsfeil';

describe('Innsendingsfeil', () => {
    test('viser feilmelding og begrunnelser når backenden avviser vedlegg', () => {
        render(<Innsendingsfeil vedleggsfeil={['Filen a.pdf er passordbeskyttet.', 'Filen b.pdf inneholder skadevare.']} />);

        const alert = screen.getByRole('alert');
        expect(within(alert).getByRole('heading', { name: /Søknaden ble ikke sendt inn/ })).toBeInTheDocument();
        expect(
            within(alert).getByText(
                'Vi kunne ikke ta imot søknaden fordi ett eller flere vedlegg ikke kan godtas. Fjern eller last opp vedleggene på nytt, og prøv å sende inn igjen.',
            ),
        ).toBeInTheDocument();
        const punkter = within(alert).getAllByRole('listitem');
        expect(punkter.map((el) => el.textContent)).toEqual([
            'Filen a.pdf er passordbeskyttet.',
            'Filen b.pdf inneholder skadevare.',
        ]);
    });

    test('viser feilmelding når søknaden avvises uten endringer', () => {
        render(<Innsendingsfeil avvistUtenEndringer={{ mottatt: '2026-04-01T10:15:00' }} />);

        const alert = screen.getByRole('alert');
        expect(within(alert).getByRole('heading', { name: /Søknaden ble ikke sendt inn/ })).toBeInTheDocument();
        expect(within(alert).getByText(/Svarene dine er de samme som i søknaden vi mottok/)).toBeInTheDocument();
    });

    test('viser ingenting når det ikke er noen feil', () => {
        const { container } = render(<Innsendingsfeil />);

        expect(container).toBeEmptyDOMElement();
    });
});
