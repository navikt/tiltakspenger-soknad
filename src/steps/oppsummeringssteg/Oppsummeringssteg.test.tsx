/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom/jest-globals';
import { beforeAll, describe, expect, jest, test } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';
import Søknad from '@/types/Søknad';
import defaultValues from '@/defaultValues';
import { Personalia } from '@/types/Personalia';
import { Tiltak } from '@/types/Tiltak';

jest.mock('../../pages/utfylling/[[...step]]', () => ({
    UtfyllingContext: jest.requireActual<typeof import('react')>('react').createContext({}),
}));

let Oppsummeringssteg: typeof import('./Oppsummeringssteg').default;
let UtfyllingContext: typeof import('../../pages/utfylling/[[...step]]').UtfyllingContext;

beforeAll(async () => {
    Oppsummeringssteg = (await import('./Oppsummeringssteg')).default;
    UtfyllingContext = (await import('../../pages/utfylling/[[...step]]')).UtfyllingContext;
});

const personalia: Personalia = {
    fornavn: 'Test',
    etternavn: 'Testesen',
    fødselsnummer: '123',
    harFylt18År: true,
    barn: [],
};

const valgtTiltak: Tiltak = {
    aktivitetId: '45avk6',
    type: 'AVKLARAG',
    typeNavn: 'Avklaring',
    arenaRegistrertPeriode: { fra: '2025-03-01', til: '2025-06-30' },
    arrangør: 'Testarrangør',
    gjennomforingId: '345678',
    visningsnavn: 'Avklaring hos Testarrangør',
};

function renderOppsummering(vedleggsfeil?: string[]) {
    function Skjema() {
        const skjema = useForm<Søknad>({
            defaultValues: {
                ...defaultValues,
                svar: {
                    ...defaultValues.svar,
                    tiltak: {
                        aktivitetId: valgtTiltak.aktivitetId,
                        periode: { fra: '2025-03-01', til: '2025-06-30' },
                    },
                },
            } as unknown as Søknad,
        });
        return (
            <UtfyllingContext value={{ personalia, valgtTiltak }}>
                <FormProvider {...skjema}>
                    <Oppsummeringssteg
                        title="Oppsummering"
                        stepNumber={6}
                        onGoToPreviousStep={jest.fn()}
                        onCompleted={jest.fn()}
                        søknadsinnsendingInProgress={false}
                        vedleggsfeil={vedleggsfeil}
                    />
                </FormProvider>
            </UtfyllingContext>
        );
    }
    render(<Skjema />);
}

describe('Oppsummeringssteg', () => {
    test('viser feilmelding og begrunnelser når backenden avviser vedlegg', () => {
        renderOppsummering(['Filen a.pdf er passordbeskyttet.', 'Filen b.pdf inneholder skadevare.']);

        const overskrift = screen.getByRole('heading', { name: /Søknaden ble ikke sendt inn/ });
        const alert = overskrift.closest('[role="alert"]');
        expect(alert).not.toBeNull();
        expect(
            within(alert as HTMLElement).getByText(
                'Vi kunne ikke ta imot søknaden fordi ett eller flere vedlegg ikke kan godtas. Fjern eller last opp vedleggene på nytt, og prøv å sende inn igjen.',
            ),
        ).toBeInTheDocument();
        const punkter = within(alert as HTMLElement).getAllByRole('listitem');
        expect(punkter.map((el) => el.textContent)).toEqual([
            'Filen a.pdf er passordbeskyttet.',
            'Filen b.pdf inneholder skadevare.',
        ]);
    });

    test('viser ingen feil-alert når vedleggsfeil ikke er satt', () => {
        renderOppsummering();

        expect(screen.queryByRole('heading', { name: /Søknaden ble ikke sendt inn/ })).not.toBeInTheDocument();
    });
});
