import { BodyLong, LocalAlert } from '@navikt/ds-react';
import EttersendOpplysninger from '@/components/ettersending/EttersendOpplysninger';
import { dateStrWithMonthNameAndHourMinute } from '@/utils/formatDate';

interface InnsendingsfeilProps {
    /** Satt når backenden avviste søknaden fordi svarene er de samme som i en søknad vi allerede har mottatt. */
    avvistUtenEndringer?: { mottatt: string };
    /** Satt når backenden avviste søknaden fordi ett eller flere vedlegg ikke kunne godtas. */
    vedleggsfeil?: string[];
}

export default function Innsendingsfeil({ avvistUtenEndringer, vedleggsfeil }: InnsendingsfeilProps) {
    const harVedleggsfeil = !!vedleggsfeil && vedleggsfeil.length > 0;

    if (!avvistUtenEndringer && !harVedleggsfeil) {
        return null;
    }

    return (
        <>
            {avvistUtenEndringer && (
                <LocalAlert status="error" role="alert" style={{ marginTop: '4rem' }}>
                    <LocalAlert.Header>
                        <LocalAlert.Title as="h2">Søknaden ble ikke sendt inn</LocalAlert.Title>
                    </LocalAlert.Header>
                    <LocalAlert.Content>
                        <BodyLong spacing>
                            Svarene dine er de samme som i søknaden vi mottok{' '}
                            {dateStrWithMonthNameAndHourMinute(avvistUtenEndringer.mottatt)}. Vil du sende en ny søknad,
                            må du endre svarene som ikke lenger stemmer.
                        </BodyLong>
                        <EttersendOpplysninger />
                    </LocalAlert.Content>
                </LocalAlert>
            )}
            {harVedleggsfeil && (
                <LocalAlert status="error" role="alert" style={{ marginTop: '4rem' }}>
                    <LocalAlert.Header>
                        <LocalAlert.Title as="h2">Søknaden ble ikke sendt inn</LocalAlert.Title>
                    </LocalAlert.Header>
                    <LocalAlert.Content>
                        <BodyLong spacing>
                            Vi kunne ikke ta imot søknaden fordi ett eller flere vedlegg ikke kan godtas. Fjern eller
                            last opp vedleggene på nytt, og prøv å sende inn igjen.
                        </BodyLong>
                        <ul>
                            {vedleggsfeil.map((melding) => (
                                <li key={melding}>{melding}</li>
                            ))}
                        </ul>
                    </LocalAlert.Content>
                </LocalAlert>
            )}
        </>
    );
}
