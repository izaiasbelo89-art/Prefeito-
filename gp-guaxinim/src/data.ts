export type Horse = {
	id: string;
	chave: string;
	l1: string;
	l2: string;
	pai: string;
	mae: string;
	avo: string;
	treinador: string;
	prop: string;
};

// Ordem da programação oficial (V GP Haras Guaxinim)
export const HORSES: Horse[] = [
	{id: 'infinito', chave: '01', l1: 'INFINITO', l2: 'SPEED MV', pai: 'ONE EAGLE SPEED MV', mae: 'MARAVILHA WAGON MV', avo: 'WAGON TO HOLLYWOOD', treinador: 'VANDO', prop: 'STUD PHOENIX APOLLO / HARAS GUAXINIM / STUD ENCANTADA / VANDO DO FRANGO'},
	{id: 'tequila', chave: '01', l1: 'TEQUILA', l2: 'APPEALS RIL', pai: 'APPEALS KING SPECIAL', mae: 'FLY SIX CASH', avo: 'SIGNED TO FLY', treinador: 'VANDO', prop: 'STUD PHOENIX APOLLO / HARAS GUAXINIM / STUD ENCANTADA / VANDO DO FRANGO'},
	{id: 'heroina', chave: '02', l1: 'HEROINA', l2: 'MIRACLE R3E', pai: 'CUPIDO STONE AD', mae: 'BEYLA MIRACLE LM', avo: 'DEAN MIRACLE', treinador: 'CHICÓ E MANOELZINHO', prop: 'RANCHO IMBIRATANHA / LINHA CRUZADA / FORTE IMPORTS / STUD TOMATE'},
	{id: 'ease', chave: '03', l1: 'EASE REASON', l2: 'LAND', pai: 'OJUARA REASON', mae: 'LUTHER EASE', avo: 'HOLLAND EASE', treinador: 'A. ARTEMAN', prop: 'STUD GADELHA / ALEXANDRE LANDIM'},
	{id: 'vencedor', chave: '04', l1: 'VENCEDOR', l2: 'EAGLE', pai: 'MISTER EAGLE MRL', mae: 'SHE EXCEL', avo: 'GRANITE LAKE', treinador: 'SADIR', prop: 'COND. MISTER EAGLE / DR. DANILO CHARLES / VINICIUS AMORIM'},
	{id: 'ternura', chave: '05', l1: 'TERNURA', l2: 'APPEALS RIL', pai: 'APPEALS KING SPECIAL', mae: 'MOTHER FIRST', avo: 'NORDICK ONLY VM', treinador: 'BRANCO', prop: 'IVALDO FALES / SAUL / CAFIFA'},
	{id: 'unica', chave: '06', l1: 'UNICA BY', l2: 'REASON EL', pai: 'OJUARA REASON', mae: 'JOIA JESS DARLIN EL', avo: 'QUEENS CAESAR', treinador: 'SOLDADINHO', prop: 'STUD LA BESTIA'},
	{id: 'kamala', chave: '07', l1: 'KAMALA', l2: 'LAKE FAFT', pai: 'ORIENTE LAKE', mae: 'SEX VRRROOM MV', avo: 'VRRROOM', treinador: 'J. GERMANO', prop: 'AUGUSTO AUTOMÓVEIS'},
	{id: 'vitorioso', chave: '08', l1: 'VITORIOSO', l2: 'LAKE PAH', pai: 'CAIO CASH HRZ', mae: 'PAMELA LAKE JAGUAR', avo: 'GRANITE LAKE', treinador: 'VANDO / J. N. SILVA', prop: 'ATILA / BORÓ'},
];

export const byId = (id: string) => HORSES.find((h) => h.id === id)!;

// Linhagens que se repetem no páreo (destaque dos pedigrees)
export const LINHAGENS = [
	{rel: 'PAI', nome: 'APPEALS KING SPECIAL', filhos: ['tequila', 'ternura']},
	{rel: 'PAI', nome: 'OJUARA REASON', filhos: ['ease', 'unica']},
	{rel: 'AVÔ MATERNO', nome: 'GRANITE LAKE', filhos: ['vencedor', 'vitorioso']},
];

export const EQUIPES = [
	'STUD PHOENIX APOLLO', 'HARAS GUAXINIM', 'STUD ENCANTADA', 'VANDO DO FRANGO', 'RANCHO IMBIRATANHA',
	'LINHA CRUZADA', 'FORTE IMPORTS', 'STUD TOMATE', 'STUD GADELHA', 'ALEXANDRE LANDIM',
	'COND. MISTER EAGLE', 'DR. DANILO CHARLES', 'VINICIUS AMORIM', 'IVALDO FALES', 'SAUL', 'CAFIFA',
	'STUD LA BESTIA', 'AUGUSTO AUTOMÓVEIS', 'ATILA', 'BORÓ',
];

export const PATROCINADORES = ['vando_do_frango', 'express_tcm', 'lavizoo'];

export const LOGOS = [
	'augusto', 'forte_imports', 'stud_tomate', 'imbiratanha', 'linha_cruzada', 'stud_la_bestia', 'aft', 'tv_inacio',
];
