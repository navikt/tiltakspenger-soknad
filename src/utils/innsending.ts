import Søknad from '@/types/Søknad';
import { Personalia } from '@/types/Personalia';
import { Tiltak } from '@/types/Tiltak';
import toSøknadJson from '@/utils/toSøknadJson';
import SøknadResponse, { SøknadUtenEndringerResponse, SøknadVedleggsfeilResponse } from '@/types/SøknadResponse';

export function lagFormDataForInnsending(søknad: Søknad, personalia: Personalia, valgtTiltak: Tiltak): FormData {
    const søknadJson = toSøknadJson(søknad.svar, personalia.barn, valgtTiltak);
    const formData = new FormData();
    formData.append('søknad', søknadJson as string);
    const { søkerOmBarnetillegg, manueltRegistrerteBarnSøktBarnetilleggFor } = søknad.svar.barnetillegg;
    søknad.vedlegg
        .filter(
            (v) =>
                søkerOmBarnetillegg &&
                manueltRegistrerteBarnSøktBarnetilleggFor.find((elem) => elem.uuid === v.uuid) != undefined,
        )
        .forEach((vedlegg, index) => {
            formData.append(`vedlegg-${index}`, vedlegg.file);
        });
    return formData;
}

export function postSøknadMultipart(formData: FormData) {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
    const url = `${basePath}/api/soknad`;
    return fetch(url, {
        method: 'POST',
        body: formData,
    });
}

export type Innsendingsresultat =
    | { type: 'mottatt'; innsendingstidspunkt: string }
    | { type: 'utenEndringer'; mottatt: string }
    | { type: 'vedleggsfeil'; meldinger: string[] }
    | { type: 'feil' };

const VEDLEGGSFEIL_KODER: ReadonlyArray<SøknadVedleggsfeilResponse['kode']> = [
    'ugyldige_vedlegg',
    'skadevare_funnet',
];

export async function tolkInnsendingssvar(response: Response): Promise<Innsendingsresultat> {
    if (response.status === 201) {
        const { innsendingTidspunkt }: SøknadResponse = await response.json();
        return { type: 'mottatt', innsendingstidspunkt: innsendingTidspunkt };
    }
    if (response.status === 400) {
        try {
            const body: unknown = await response.json();
            if (typeof body === 'object' && body !== null) {
                const { kode, melding } = body as Partial<SøknadVedleggsfeilResponse>;
                if (kode && VEDLEGGSFEIL_KODER.includes(kode) && typeof melding === 'string') {
                    const meldinger = melding
                        .split('\n')
                        .map((linje) => linje.trim())
                        .filter((linje) => linje.length > 0);
                    const unikeMeldinger = [...new Set(meldinger)];
                    if (unikeMeldinger.length > 0) {
                        return { type: 'vedleggsfeil', meldinger: unikeMeldinger };
                    }
                }
            }
        } catch {
            return { type: 'feil' };
        }
        return { type: 'feil' };
    }
    if (response.status === 409) {
        const body: Partial<SøknadUtenEndringerResponse> = await response.json().catch(() => ({}));
        if (body.kode === 'søknad_uten_endringer' && body.mottatt) {
            return { type: 'utenEndringer', mottatt: body.mottatt };
        }
    }
    return { type: 'feil' };
}
