/* What changes in pt.js when the walker is addressed formally (`formal: true` in the character's file).
   Only the lines that differ. A list here replaces the whole list. */
export default {
  goals: {
    bakery: {
      win: ['Trouxe o pão', 'A padaria estava quase a fechar. O passeio já tinha fechado.'],
      closed: ['A padaria fechou', 'Perdeu contra 140 metros. A carrinha do pão está no passeio.'],
    },
  },
  tooNarrow: 'Estreito demais para si',
  say: {
    crownkind: {
      painted: ['A lei diz cinco metros antes da passadeira. A câmara pintou zero.', 'Pode atravessar aqui. Não pode é chegar.'],
    },
    enter: ['O passeio acabou. Vai pela sala de estar.', 'Entra. Ninguém estranha. É assim o dia todo.'],
    leave: ['Deram-lhe sopa. Melhor serviço do que a câmara.', 'Sai pelo outro lado. Pediram-lhe que trouxesse pão, da próxima vez.'],
    scratch: [
      'O carro riscou-se ao passar por si. A pintura fica por sua conta: 340 €.',
      'Outro risco. O seguro dele não cobre passeios. A conta é sua.',
    ],
    cousin: 'O seu primo tirou-o dali. Nove segundos, sem motor.',
    cousinsign: 'O seu primo levou o sinal. A câmara vai dar por isso na primavera.',
    captain: 'O Capitão Passadeira pintou uma passadeira por cima. Tem prioridade.',
    policeself: [
      'Há um telefone a tocar dentro daquele carro.',
      'Atenderam. “Estamos aqui em serviço.”',
      '“Foi você que nos chamou.” Metem-se no carro e vão-se embora.',
    ],
    idle: { nocar: 'Guarde-o para um carro.', nothing: 'Nada a participar. Aproveite.' },
    honk: ['Buzinaram. Está a estorvar os carros que estão a estorvar.'],
    fall: ['A estrada não está ali para si.'],
    curb: ['Rodas precisam de rampa. Procure o lancil amarelo.'],
    post: ['Um poste, mesmo onde ia passar.'],
    car: ['Tocou no carro. O carro está bem. Você não.'],
    sign: ['O sinal dá-lhe as boas-vindas.'],
    road: ['Está na estrada, com o trânsito.'],
  },
  end: { snap: ['Comprou um carro', 'A paciência chegou a zero. Já sabe onde o estacionar.'] },
  title: 'Hoje foi',
  stats: { bills: 'Pinturas pagas por si' },
  savehow: 'Para guardar, prima a imagem sem largar ou clique com o botão direito.',
  /* no "o" or "a": the judge is a woman and the elder a man */
  news: { '0.5.3': 'O jogo agora diz quando foi um carro estacionado a esconder do condutor quem ia a passar.' },
  howto: [
    'Chegue a horas, e antes de perder a paciência.',
    'Passe por onde couber. Quando não cabe, resta a estrada, e a estrada tem trânsito.',
    'Coroe os carros em cima do passeio. Não estraga nada, acalma e carrega o seu poder.',
    'Ligue para a polícia ou para a câmara, se gosta de surpresas. Se o botão ficar azul, é assunto para a câmara.',
    'Se nada resultar, use o Favor: o seu primo conhece alguém e faz desaparecer um carro ou um sinal. Só uma vez por rua.',
    'Onde uma casa ocupa o passeio todo, entre por uma porta e saia pela outra.',
    'Rodas não sobem lancis: use as rampas amarelas.',
  ],
  touchhow: 'No telemóvel: arraste na rua para andar.',
  world: { say: { look: 'OLHE PARA OS DOIS LADOS!' } },
};
