import { InformationSquareIcon } from '@navikt/aksel-icons';
import { BodyLong, InfoCard, LocalAlert } from '@navikt/ds-react';
import EttersendOpplysninger from '@/components/ettersending/EttersendOpplysninger';
import { dateStrWithMonthNameAndHourMinute } from '@/utils/formatDate';

interface ForrigeSøknadVarselProps {
    mottatt: string;
    ingenEndringer: boolean;
    harEndringer: boolean;
}

export default function ForrigeSøknadVarsel({ mottatt, ingenEndringer, harEndringer }: ForrigeSøknadVarselProps) {
    if (ingenEndringer) {
        return (
            <LocalAlert status="warning" style={{ marginTop: '2rem' }}>
                <LocalAlert.Header>
                    <LocalAlert.Title as="h2">Du har ikke endret noen svar</LocalAlert.Title>
                </LocalAlert.Header>
                <LocalAlert.Content>
                    <BodyLong spacing>
                        Svarene dine er de samme som i søknaden vi mottok {dateStrWithMonthNameAndHourMinute(mottatt)}.
                        Vi tar ikke imot en ny søknad med de samme svarene. Gå tilbake og endre svarene som ikke lenger
                        stemmer.
                    </BodyLong>
                    <EttersendOpplysninger />
                </LocalAlert.Content>
            </LocalAlert>
        );
    }

    if (harEndringer) {
        return (
            <InfoCard data-color="info" style={{ marginTop: '2rem' }}>
                <InfoCard.Message icon={<InformationSquareIcon aria-hidden />}>
                    Svar som er endret siden søknaden vi mottok {dateStrWithMonthNameAndHourMinute(mottatt)} er merket
                    med «Endret».
                </InfoCard.Message>
            </InfoCard>
        );
    }

    return null;
}
