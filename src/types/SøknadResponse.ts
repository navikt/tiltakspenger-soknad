interface SøknadResponse {
    innsendingTidspunkt: string;
}

export default SøknadResponse;

/** Svaret med status 409 når søknaden har samme tiltak, periode og svar som en søknad vi allerede har mottatt. */
export interface SøknadUtenEndringerResponse {
    kode: 'søknad_uten_endringer';
    mottatt: string;
    melding: string;
}

/** Svaret med status 400 når ett eller flere vedlegg ikke kan godtas av soknad-api. */
export interface SøknadVedleggsfeilResponse {
    kode: 'ugyldige_vedlegg' | 'skadevare_funnet';
    melding: string;
}
