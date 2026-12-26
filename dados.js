/* =====================================================================
   dados.js — fonte única de verdade dos experimentos.
   Para adicionar um novo: copie um objeto e preencha os campos.
   Campo "teoria" aceita HTML puro (h3, p, ul, code, img…) e LaTeX ($...$, $$...$$).
   "simulacao" e "jogo" podem ficar vazios ("") → mostram "Em breve".
   ===================================================================== */

const EXPERIMENTOS = [
  {
    id: "planck",
    titulo: "Determinação da Constante de Planck",
    descricao: "Simulação interativa do efeito fotoelétrico: mede-se a tensão de corte U₀ para diferentes filtros interferenciais e ajusta-se a reta U₀ × ν para obter a constante de Planck.",
    categoria: "Efeito Fotoelétrico",
    tags: ["planck", "fotoelétrico", "fóton", "tensão de corte", "einstein"],
    icone: "⚛",
    cor: "#a78bfa",
    corClara: "#7c3aed",
    tituloDestaque: "Constante de Planck",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/planck/index.html",
    jogo:      "simulações e jogos/planck/jogo.html",
    teoria: String.raw`
      <h3>Objetivos do experimento</h3>
      <ul>
        <li>Investigar experimentalmente o <strong>efeito fotoelétrico</strong>, diferenciando o papel da intensidade luminosa e da frequência da radiação incidente sobre a energia dos fotoelétrons.</li>
        <li>Medir a tensão de corte $U_0$ para quatro filtros interferenciais da lâmpada de mercúrio (Hg), construir o gráfico linear $U_0 \times \nu$ e determinar a <strong>constante de Planck</strong> ($h$), a <strong>função trabalho</strong> ($W$) e a <strong>frequência de corte</strong> ($\nu_0$).</li>
      </ul>

      <h4>1. O efeito fotoelétrico e os quanta de luz</h4>
      <p>
        Quando radiação eletromagnética de comprimento de onda suficientemente curto incide sobre uma
        superfície metálica, elétrons são ejetados do material — fenômeno conhecido como
        <strong>efeito fotoelétrico</strong>. A teoria ondulatória clássica previa que a energia cinética
        dos elétrons deveria aumentar com a <em>intensidade</em> da luz incidente e que qualquer frequência
        seria capaz de arrancar elétrons, bastando esperar tempo suficiente.
      </p>
      <p>
        Os resultados experimentais mostraram o oposto: a energia cinética máxima dos fotoelétrons depende
        exclusivamente da <strong>frequência</strong> $\nu$ da luz, e <strong>não</strong> da sua intensidade.
        Em 1905, Albert Einstein explicou o fenômeno propondo que a luz é composta por pacotes discretos
        de energia — os <strong>fótons</strong> — cada um transportando energia proporcional à frequência:
      </p>
      <div class="eq">$$ E = h\,\nu = \frac{h\,c}{\lambda} $$</div>
      <p>
        onde $h = 6{,}626 \times 10^{-34}\ \text{J}\cdot\text{s}$ é a constante de Planck,
        $c = 2{,}998 \times 10^{8}\ \text{m/s}$ é a velocidade da luz no vácuo e $\lambda$ é o comprimento de onda.
      </p>
      <div class="destaque">
        <strong>Importante:</strong> a intensidade da luz determina apenas o <strong>número</strong> de fotoelétrons
        emitidos por segundo (a corrente fotoelétrica), não a energia de cada elétron. Por isso, a tensão de corte
        $U_0$ permanece inalterada quando o diafragma de íris é aberto ou fechado — apenas o tempo de carregamento
        do capacitor muda.
      </div>

      <h4>2. Balanço de energia e tensão de corte ($U_0$)</h4>
      <p>
        Cada fotoelétron absorve a energia de um fóton ($h\nu$) e gasta parte dela para escapar da superfície
        do metal — a <strong>função trabalho</strong> $W$. O excedente converte-se em energia cinética máxima
        $E_{c,\text{máx}}$. No circuito com amplificador eletrométrico, os fotoelétrons que alcançam o ânodo
        carregam um capacitor até que o potencial contrário atinja a <strong>tensão de corte</strong> $U_0$,
        capaz de frear até os elétrons mais energéticos:
      </p>
      <div class="eq">$$ e\,U_0 = E_{c,\text{máx}} = h\,\nu - W $$</div>
      <p>
        Dividindo ambos os lados pela carga elementar $e = 1{,}602 \times 10^{-19}\ \text{C}$, obtemos a
        equação linear de $U_0$ em função da frequência $\nu$:
      </p>
      <div class="eq">$$ U_0(\nu) = \frac{h}{e}\,\nu - \frac{W}{e} \qquad\Longrightarrow\qquad \frac{\Delta U_0}{\Delta \nu} = \frac{h}{e} $$</div>
      <p>
        Assim, o gráfico $U_0 \times \nu$ é uma <strong>reta</strong> cuja inclinação (coeficiente angular)
        fornece $h/e$, cuja ordenada na origem fornece $-W/e$, e cujo corte no eixo horizontal ($U_0 = 0$)
        revela a <strong>frequência de corte</strong> $\nu_0 = W/h$. Para frequências abaixo de $\nu_0$
        ($\nu < \nu_0$), nenhum fóton possui energia suficiente para liberar elétrons, independentemente da
        intensidade luminosa.
      </p>

      <h4>3. Bancada óptica e filtros interferenciais</h4>
      <p>
        A montagem reúne uma <strong>lâmpada de mercúrio (Hg)</strong>, um <strong>diafragma de íris</strong>
        (que controla a intensidade entre $15\%$ e $100\%$), uma <strong>lente convergente</strong>
        ($f = 100\ \text{mm}$), um <strong>tambor com quatro filtros interferenciais</strong> e uma
        <strong>fotocélula</strong> acoplada ao amplificador eletrométrico com chave de descarga:
      </p>
      <ul>
        <li><strong>Amarelo:</strong> $\lambda = 578\ \text{nm}$ ($\nu \approx 518{,}7\ \text{THz}$, $E \approx 2{,}15\ \text{eV}$, $U_0 \approx 0{,}765\ \text{V}$)</li>
        <li><strong>Verde:</strong> $\lambda = 546\ \text{nm}$ ($\nu \approx 549{,}1\ \text{THz}$, $E \approx 2{,}27\ \text{eV}$, $U_0 \approx 0{,}891\ \text{V}$)</li>
        <li><strong>Azul:</strong> $\lambda = 436\ \text{nm}$ ($\nu \approx 687{,}6\ \text{THz}$, $E \approx 2{,}84\ \text{eV}$, $U_0 \approx 1{,}464\ \text{V}$)</li>
        <li><strong>Violeta:</strong> $\lambda = 405\ \text{nm}$ ($\nu \approx 740{,}2\ \text{THz}$, $E \approx 3{,}06\ \text{eV}$, $U_0 \approx 1{,}681\ \text{V}$)</li>
      </ul>
      <div class="destaque">
        Valores de referência adotados no modelo teórico: $\;h_{\text{ref}} = 6{,}626 \times 10^{-34}\ \text{J}\cdot\text{s}$,
        $\;e = 1{,}602 \times 10^{-19}\ \text{C}$, $\;W = 1{,}38\ \text{eV}$ e $\;\nu_0 = W/h \approx 333{,}7\ \text{THz}$.
      </div>

      <h4>4. Sobre esta simulação</h4>
      <ul>
        <li>A bancada óptica e o voltímetro analógico/digital operam em <strong>modelo teórico puro</strong>, reproduzindo o carregamento gradual do capacitor até a tensão de corte $U_0$ de cada filtro.</li>
        <li>Alterar a abertura do diafragma de íris modifica a velocidade de carregamento do capacitor (corrente fotoelétrica), mas mantém $U_0$ e $E_{c,\text{máx}}$ rigorosamente constantes para um mesmo filtro.</li>
        <li>A partir de dois ou mais filtros distintos registrados, o gráfico $U_0 \times \nu$ traça automaticamente a reta ajustada e extrapola o intercepto horizontal até a frequência de corte $\nu_0$.</li>
        <li>Use a chave <strong>Descarregar capacitor</strong> para zerar a tensão antes de repetir uma leitura ou observar novamente a dinâmica de carga.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas quantitativas complementares</h3>
      <p>O roteiro investigativo guiado completo (<strong>3 Etapas · 8 Atividades</strong>) está integrado diretamente dentro do simulador. Use as tarefas abaixo como apoio para cálculos no caderno e discussão em relatório:</p>
      <ol class="tarefas">
        <li><b>Efeito da intensidade luminosa.</b> Selecione um filtro, reduza o diafragma de íris ao mínimo ($15\%$) e observe o carregamento do capacitor até $U_0$. Repita para $50\%$ e $100\%$: por que a tensão final $U_0$ não se altera, embora o capacitor carregue mais rápido?</li>
        <li><b>Conservação de energia por filtro.</b> Registre os quatro filtros mantendo a intensidade fixa. Para cada um, compare a energia do fóton $E = h\nu$ com a energia cinética máxima $E_{c,\text{máx}} = eU_0$ e calcule a diferença $E - E_{c,\text{máx}}$. O que representa esse valor constante?</li>
        <li><b>Determinação da constante de Planck ($h$).</b> Converta o coeficiente angular $\Delta U_0 / \Delta \nu$ obtido em $\text{V/THz}$ para $\text{V}\cdot\text{s}$ ($1\ \text{THz} = 10^{12}\ \text{Hz}$), multiplique por $e = 1{,}602 \times 10^{-19}\ \text{C}$ e compare com $h_{\text{ref}} = 6{,}626 \times 10^{-34}\ \text{J}\cdot\text{s}$.</li>
        <li><b>Função trabalho ($W$) e frequência de corte ($\nu_0$).</b> Obtenha $W$ tanto em elétron-volts ($\text{eV}$) quanto em joules ($1\ \text{eV} = 1{,}602 \times 10^{-19}\ \text{J}$) a partir do coeficiente linear e verifique a relação $\nu_0 = W/h \approx 333{,}7\ \text{THz}$ no corte do gráfico em $U_0 = 0$.</li>
        <li><b>Desvios no laboratório real.</b> Discuta como o potencial de contato entre o cátodo e o ânodo da fotocélula e eventuais correntes de fuga no capacitor podem deslocar o valor experimental de $W$ e introduzir erros sistemáticos na determinação de $h$.</li>
      </ol>
    `
  },

  {
    id: "deflexao-eletrons-campos",
    titulo: "Investigando a deflexão de elétrons em campos elétricos e magnéticos",
    descricao: "Tubo de Thomson interativo: investigue a trajetória parabólica de elétrons em campo elétrico, a deflexão circular em campo magnético e o equilíbrio entre os dois campos.",
    categoria: "Elétron",
    tags: ["deflexão de elétrons", "campo elétrico", "campo magnético", "thomson", "raios catódicos"],
    icone: "🔬",
    cor: "#38bdf8",
    corClara: "#0284c7",
    tituloDestaque: "elétricos e magnéticos",
    data: "2025",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/thomson/thomson.html",
    jogo:      "simulações e jogos/thomson/jogo.html",
    teoria: String.raw`
      <h3>Explicação física</h3>
      <p>
        Na ampola de Thomson, os elétrons são emitidos por um cátodo aquecido (efeito termiônico),
        acelerados por uma tensão de aceleração $U_a$ e colimados por uma fenda. Em seguida atravessam uma
        região onde atuam um campo elétrico (capacitor de placas paralelas) ou um campo magnético
        (par de bobinas de Helmholtz). O feixe torna-se visível sobre uma tela luminosa graduada,
        onde se leem os pares $(x,\,y)$.
      </p>

      <h4>1. Deflexão no campo elétrico</h4>
      <p>
        Entre as placas, o elétron sofre a ação da força $F_e = eE$. Como o campo é perpendicular à
        velocidade inicial, a trajetória é uma <strong>parábola</strong>. Combinando a cinemática com o balanço
        de energia $\tfrac12 m v^2 = eU_a$, obtém-se:
      </p>
      <div class="eq">$$ y = \frac{E}{4\,U_a}\,x^2 $$</div>
      <p>
        Devido à geometria real do tubo (efeito de borda das placas), o campo efetivo é menor que o
        valor ideal $E_{\text{teo}} = U_p/d$. O modelo adota o fator construtivo de correção:
      </p>
      <div class="eq">$$ E_{\text{ef}} = 0{,}75 \cdot \frac{U_p}{d} \quad\Rightarrow\quad
      y = 0{,}75\,\frac{U_p}{4\,U_a\,d}\,x^2 $$</div>
      <p>
        Note que $y \propto x^2$ (parábola), $y \propto U_p$ (linear na tensão das placas) e
        $y \propto 1/U_a$ (inversamente proporcional à tensão de aceleração, pois elétrons mais rápidos
        permanecem menos tempo entre as placas).
      </p>

      <h4>2. Deflexão no campo magnético</h4>
      <p>
        O campo magnético gerado pelo par de bobinas de Helmholtz, perpendicular ao plano do feixe,
        produz a força de Lorentz $\vec F_m = -e\,(\vec v \times \vec B)$, sempre perpendicular à velocidade.
        Como a força magnética não realiza trabalho, o módulo de $v$ permanece constante e a trajetória
        é um <strong>arco de circunferência</strong> de raio $r$:
      </p>
      <div class="eq">$$ r = \frac{m v}{e B} \qquad\text{e}\qquad \frac12 m v^2 = e U_a
      \;\Rightarrow\; r = \frac{1}{B}\sqrt{\frac{2\,m\,U_a}{e}} $$</div>
      <p>A geometria do arco fornece o desvio vertical $y$ em função de $x$:</p>
      <div class="eq">$$ y = r - \sqrt{r^2 - x^2} $$</div>

      <h4>3. Campo das bobinas de Helmholtz</h4>
      <div class="eq">$$ B = \mu_0\left(\frac{4}{5}\right)^{3/2}\frac{N\,i}{R} $$</div>
      <p>
        com $N = 320$ espiras, $R = 6{,}7\ \text{cm}$ ($k \approx 4{,}2946\ \text{mT/A}$) e $i$ a corrente
        que percorre as duas bobinas em série.
      </p>

      <h4>4. Orientação da força magnética (regra da mão esquerda)</h4>
      <p>
        Os elétrons entram da esquerda para a direita ($+\hat{x}$) com carga negativa ($q = -e$).
        Ao aplicar a <strong>regra da mão esquerda</strong> (dedo indicador no sentido de $\vec B$ e dedo médio
        no sentido da velocidade $\vec v$), é preciso <strong>inverter o sentido do polegar</strong> para obter
        a orientação correta da força sobre o elétron:
      </p>
      <ul>
        <li><strong>Sentido Padrão ($+y$, $\odot$):</strong> $\vec B$ aponta <em>saindo da tela</em>; como $(+\hat{x}) \times (+\hat{z}) = -\hat{y}$ e a carga é negativa, a força aponta para cima ($+\hat{y}$).</li>
        <li><strong>Sentido Invertido ($-y$, $\otimes$):</strong> $\vec B$ aponta <em>entrando na tela</em> (invertendo o sentido da corrente $i$ nas bobinas); a força passa a apontar para baixo ($-\hat{y}$).</li>
        <li><strong>Módulo × sentido vetorial:</strong> o cartão inferior <em>Campo magnético B</em> mostra sempre o módulo escalar ($B \ge 0$ em mT), enquanto o sentido vetorial é indicado no selo superior e sobre o tubo pelos símbolos $\odot$ (saindo) e $\otimes$ (entrando), ou $\vec{B} = 0$ quando $i = 0$.</li>
      </ul>

      <h4>5. Carga específica do elétron</h4>
      <p>Conhecendo $U_a$, $B$ e o raio $r$ da trajetória circular, obtém-se:</p>
      <div class="eq">$$ \frac{e}{m} = \frac{2\,U_a}{\left(B\,r\right)^2} $$</div>
      <p>
        O raio pode ser extraído diretamente de um par medido $(x,y)$ na tela, pois a circunferência
        passa pela origem e tem centro em $(0,r)$:
      </p>
      <div class="eq">$$ r = \frac{x^2 + y^2}{2y} $$</div>
      <div class="destaque">
        Valor de referência (literatura): $\;e/m_0 = 1{,}7588\times10^{11}\ \text{C/kg}$.
      </div>

      <h4>6. Sobre esta simulação</h4>
      <ul>
        <li>Os cálculos usam as constantes físicas reais ($e$, $m_e$, $\mu_0$) em modelo clássico não relativístico (para $U_a = 3{,}0\ \text{kV}$, $v = 3{,}25 \times 10^7\ \text{m/s}$).</li>
        <li>Os 4 cartões abaixo do tubo exibem em tempo real a velocidade $v$, o cursor $(x; y)$, o módulo do campo ($E$ ou $B$) e a classificação da trajetória ou raio $r$.</li>
        <li>Se a deflexão calculada exceder $d/2$, o elétron <strong>colide com a placa</strong> do capacitor e o feixe é interrompido.</li>
        <li>As bobinas de Helmholtz ganham destaque em roxo no modo <strong>magnético</strong>, acompanhadas da sinalização vetorial $\odot$ e $\otimes$ sobre o tubo e no selo superior.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas quantitativas complementares</h3>
      <p>
        As investigações qualitativas passo a passo (4 Etapas · 9 Atividades) estão guiadas pelo Prof. Fóton
        dentro da própria simulação. As propostas abaixo complementam o experimento com análises quantitativas
        usando a exportação em CSV e os parâmetros padrão do simulador ($U_a = 3{,}0\ \text{kV}$ e $d = 8{,}0\ \text{cm}$):
      </p>
      <ol class="tarefas">
        <li><b>Campo elétrico — dependência em $x$.</b> Fixe $U_a = 3{,}0\ \text{kV}$ e $d = 8{,}0\ \text{cm}$. Registre séries ($x = 1\text{ a }9\ \text{cm}$) para $U_p = 1{,}0$, $2{,}0$, $3{,}0$ e $4{,}0\ \text{kV}$. Verifique que os pontos obedecem a $y = A\,x^2$, determine $A$ em cada caso e compare com $A_{\text{teo}} = 0{,}75\,U_p/(4\,U_a\,d)$.</li>

        <li><b>Campo elétrico — dependência em $U_p$.</b> Com $x = 9{,}0\ \text{cm}$ fixo, verifique a proporcionalidade linear entre o desvio $y$ e a tensão nas placas $U_p$ (de $0{,}0$ a $4{,}0\ \text{kV}$) e esboce o gráfico $y \times U_p$.</li>

        <li><b>Campo elétrico — dependência em $U_a$.</b> Mantenha $U_p = 2{,}0\ \text{kV}$ e $d = 8{,}0\ \text{cm}$, variando $U_a$ de $1{,}0$ a $5{,}0\ \text{kV}$. Compare os desvios em $U_a = 1{,}5\ \text{kV}$ e $U_a = 5{,}0\ \text{kV}$ e explique fisicamente por que $y \propto 1/U_a$.</li>

        <li><b>Colisão com a placa.</b> Aumente $U_p$ ou reduza $U_a$ (ou $d$) até o feixe atingir a placa superior. Determine a posição $x$ da colisão e escreva a condição matemática para que o feixe chegue à tela luminosa em $x = 9{,}0\ \text{cm}$ sem colidir.</li>

        <li><b>Campo magnético — forma da curva e raio $r$.</b> Fixe $U_a = 3{,}0\ \text{kV}$ e $d = 8{,}0\ \text{cm}$ e registre séries para $i = 150\ \text{mA}$ e $i = 255\ \text{mA}$. Confirme que os pontos seguem $y = r - \sqrt{r^2 - x^2}$ e compare o raio calculado por $r = (x^2 + y^2)/(2y)$ com o valor exibido no cartão inferior.</li>

        <li><b>Relação $r \times 1/B$ e carga específica $e/m$.</b> Calcule $B$ pela equação das bobinas de Helmholtz para $i = 100$, $150$, $200$ e $255\ \text{mA}$, construa o gráfico $r \times 1/B$ e estime $e/m = 2U_a/(Br)^2$, comparando com $1{,}7588\times10^{11}\ \text{C/kg}$.</li>

        <li><b>Inversão de polaridade e regra da mão esquerda.</b> Em $i = 255\ \text{mA}$, compare os estados Padrão ($+y$, $\odot$) e Invertido ($-y$, $\otimes$). Justifique por que o módulo $B = 1{,}10\ \text{mT}$ e o raio $r = 16{,}87\ \text{cm}$ não se alteram enquanto o desvio muda de $+2{,}60\ \text{cm}$ para $-2{,}60\ \text{cm}$.</li>

        <li><b>Equilíbrio de campos cruzados (seletor de velocidades).</b> No experimento histórico de Thomson, campos elétrico e magnético cruzados anulam o desvio do feixe quando $F_e = F_m$. Mostre que isso ocorre para $v = E/B$ e relacione esse resultado com a determinação de $e/m$.</li>
      </ol>
    `
  },

  {
    id: "interferometro-michelson",
    titulo: "Interferômetro de Michelson",
    descricao: "Simulação interativa com laser He-Ne: observe franjas de interferência na tela, ajuste o micrômetro com engrenagem redutora e determine o comprimento de onda λ.",
    categoria: "Óptica",
    tags: ["michelson", "interferometria", "laser", "he-ne", "franjas", "óptica"],
    icone: "🔴",
    cor: "#f43f5e",
    corClara: "#dc2626",
    tituloDestaque: "Michelson",
    data: "2025",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/michelson/index.html",
    jogo:      "simulações e jogos/michelson/jogo.html",
    teoria: String.raw`
      <h3>Princípio do Interferômetro de Michelson</h3>
      <p>
        O interferômetro de Michelson é um dispositivo óptico de divisão de amplitude que opera com luz coerente
        (laser He-Ne de comprimento de onda $\lambda = 632{,}8\text{ nm}$). O feixe emitido incide em um
        <strong>divisor de feixe</strong> a $45^\circ$, que separa a onda luminosa em dois feixes: um transmitido
        em direção ao espelho plano móvel $M_1$ e outro refletido para o espelho fixo $M_2$.
      </p>

      <h3>Diferença de caminho óptico e franjas de interferência</h3>
      <p>
        Após refletirem nos espelhos, os feixes retornam ao divisor e se recombinam em direção à tela translúcida.
        A diferença de caminho geométrico percorrida pelos dois feixes gera uma diferença de fase $\Delta\phi$:
      </p>
      <div class="eq">$$\Delta\phi = \frac{2\pi}{\lambda}\cdot(2\,\Delta s)$$</div>
      <p>
        Quando o espelho móvel é deslocado por uma distância $\Delta s$, o caminho óptico ida-e-volta varia
        em $2\,\Delta s$. Cada deslocamento de $\lambda/2$ faz com que exatamente um máximo de intensidade
        (franja brilhante) passe pelo ponto fixo de referência:
      </p>
      <div class="eq">$$Z\cdot\lambda = 2\cdot\Delta s \quad\Longrightarrow\quad \boxed{\;\lambda = \frac{2\,\Delta s}{Z}\;}$$</div>
      <p>
        Com a engrenagem redutora acoplada ao micrômetro, cada volta completa ($N = 1$) avança
        $\Delta s = 5{,}0\,\mu\text{m}$:
      </p>
      <div class="eq">$$\Delta s = 5{,}0\,\mu\text{m}\cdot N$$</div>

      <h3>Roteiro do experimento</h3>
      <ol>
        <li>Gire a engrenagem redutora por $N = 1$, $N = 2$ e $N = 3$ voltas completas.</li>
        <li>Registre o número de máximos contados ($Z$) no ponto de referência da tela.</li>
        <li>Calcule $\lambda = 2\,\Delta s / Z$ e compare com o valor de referência ($\lambda = 632{,}8\text{ nm}$).</li>
        <li>Explore o efeito do desalinhamento angular ($\theta$), da lente divergente e da vibração mecânica.</li>
      </ol>
    `
  },

  {
    id: "carga-especifica-eletron",
    titulo: "Determinação da Carga Específica do Elétron",
    descricao: "Simulação didática com tubo de feixe fino e bobinas de Helmholtz: ajuste a tensão de aceleração U e a corrente I para medir o raio da órbita circular e determinar e/m.",
    categoria: "Elétron",
    tags: ["carga específica", "e/m", "elétron", "helmholtz", "força de lorentz", "feixe fino"],
    icone: "⚡",
    cor: "#38bdf8",
    corClara: "#0284c7",
    tituloDestaque: "Carga Específica do Elétron",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/carga especifica do eletron/index.html",
    jogo:      "simulações e jogos/carga especifica do eletron/jogo.html",
    teoria: String.raw`
      <h3>Objetivos do experimento</h3>
      <ul>
        <li>Estudar a deflexão de elétrons em um campo magnético homogêneo formando uma órbita circular no tubo de feixe fino.</li>
        <li>Determinar a relação entre a corrente nas bobinas de Helmholtz ($I$) e a tensão de aceleração ($U$) para um raio de órbita constante ($r$).</li>
        <li>Determinar experimentalmente a carga específica do elétron ($e/m_e$) a partir da linearização $U \times I^2$ e comparar com o valor de referência.</li>
      </ul>

      <h3>Explicação física</h3>
      <p>
        A massa do elétron ($m_e$) é difícil de ser medida diretamente em laboratório. Por isso, é muito
        mais prático determinar primeiro a sua <strong>carga específica</strong> ($e/m_e$) — a razão entre a
        carga elementar $e$ e a massa $m_e$ — a partir da qual se obtém $m_e$ conhecida a carga $e$.
      </p>

      <h4>1. Emissão termiônica, aceleração e força de Lorentz</h4>
      <p>
        No tubo de feixe fino, os elétrons são emitidos por um cátodo aquecido (<strong>efeito termiônico</strong>)
        e acelerados até o ânodo por uma diferença de potencial $U$. Desprezando a velocidade inicial, a
        energia cinética adquirida é:
      </p>
      <div class="eq">$$e\,U = \frac{1}{2}\,m_e\,v^2 \quad\Longrightarrow\quad v = \sqrt{\frac{2\,e\,U}{m_e}}$$</div>
      <p>
        Ao penetrar em uma região de campo magnético homogêneo $\vec B$ (gerado pelo par de bobinas de
        Helmholtz), cada elétron sofre a ação da <strong>força de Lorentz</strong>:
      </p>
      <div class="eq">$$\vec F_L = -e\left(\vec v \times \vec B\right)$$</div>
      <p>
        Quando o feixe entra perpendicularmente ao campo ($\vec v \perp \vec B$), o módulo da força vale
        $F = e\,v\,B$. Como $\vec F_L$ é sempre perpendicular à velocidade, ela não realiza trabalho (o
        módulo de $v$ permanece constante) e atua como <strong>força centrípeta</strong>, curvando o feixe em
        uma órbita circular de raio $r$:
      </p>
      <div class="eq">$$e\,v\,B = m_e\,\frac{v^2}{r} \quad\Longrightarrow\quad \frac{e}{m_e} = \frac{v}{r\,B}$$</div>

      <h4>2. Raio da órbita e equação central de $e/m_e$</h4>
      <p>
        Eliminando a velocidade $v$ entre o balanço de energia cinética e a condição centrípeta, obtém-se
        tanto a expressão para o raio da órbita quanto a equação central do experimento:
      </p>
      <div class="eq">$$r = \frac{1}{B}\sqrt{\frac{2\,U}{e/m_e}} \qquad\Longleftrightarrow\qquad \boxed{\;\frac{e}{m_e} = \frac{2\,U}{(r\,B)^2}\;}$$</div>
      <p>
        Observe que, mantendo $U$ constante, aumentar o campo magnético $B$ reduz o raio $r$ da órbita
        ($r \propto 1/B$); já mantendo $B$ constante, aumentar a tensão de aceleração $U$ amplia o raio
        ($r \propto \sqrt{U}$). Se o eixo das bobinas não estiver perpendicular à velocidade inicial, surge
        uma componente de velocidade paralela a $\vec B$ e a trajetória torna-se <strong>helicoidal</strong>.
      </p>

      <h4>3. Campo magnético das bobinas de Helmholtz</h4>
      <p>
        Um par de bobinas idênticas de raio $R$ e $n$ espiras cada, montadas coaxialmente a uma distância
        igual ao próprio raio ($d = R$), gera em sua região central um campo magnético praticamente uniforme
        e proporcional à corrente $I$ que as percorre em série:
      </p>
      <div class="eq">$$B = k\,I, \qquad k = \mu_0\left(\frac{4}{5}\right)^{3/2}\frac{n}{R}$$</div>
      <p>
        Com $\mu_0 = 4\pi\times 10^{-7}\ \text{T}\cdot\text{m/A}$, $n = 130$ espiras por bobina e
        $R = 150\ \text{mm} = 0{,}150\ \text{m}$, o fator de proporcionalidade teórico vale:
      </p>
      <div class="eq">$$k \approx 0{,}7793\ \text{mT/A} \approx 0{,}78\ \text{mT/A}$$</div>

      <h4>4. Linearização $U \times I^2$ e visualização do feixe</h4>
      <p>
        Substituindo $B = k\,I$ na equação central e mantendo o raio $r$ fixo, obtém-se uma
        <strong>relação linear que passa pela origem</strong> entre a tensão de aceleração $U$ e o quadrado
        da corrente $I^2$:
      </p>
      <div class="eq">$$U = \left(\frac{e}{m_e}\cdot\frac{1}{2}\,r^2\,k^2\right) I^2 = \alpha\,I^2$$</div>
      <p>
        Medindo o coeficiente angular $\alpha$ da reta ajustada no gráfico $U \times I^2$, calcula-se a
        carga específica do elétron por:
      </p>
      <div class="eq">$$\frac{e}{m_e} = \frac{2\,\alpha}{r^2\,k^2}$$</div>
      <p>
        O bulbo do tubo de feixe fino contém <strong>gás hidrogênio a baixa pressão</strong>: ao colidir com
        as moléculas de gás, os elétrons as excitam e provocam emissão luminosa ao longo do trajeto. Assim, a
        órbita torna-se <strong>visível indiretamente</strong> em câmara escura, permitindo medir seu diâmetro
        $2r$ (e portanto o raio $r$) com o cursor de medição.
      </p>

      <div class="destaque">
        Valor de referência (literatura): $\;e/m_e = 1{,}7588\times 10^{11}\ \text{C/kg}\;(\approx 1{,}76\times 10^{11}\ \text{C/kg})$.
      </div>

      <h4>5. Sobre esta simulação</h4>
      <ul>
        <li>Os cálculos utilizam as constantes físicas reais ($e/m_e = 1{,}75882\times 10^{11}\ \text{C/kg}$ e $\mu_0$) e o fator teórico das bobinas de Helmholtz ($k = 0{,}7793\ \text{mT/A}$).</li>
        <li>O feixe emerge horizontalmente do canhão de elétrons na base do bulbo: com corrente nula ($I = 0$) segue em linha reta até o vidro; com campo magnético ativo, curva-se em sentido horário ($\vec B$ entrando na tela) em órbita tangente ao canhão.</li>
        <li>Quando o raio físico calculado excede o limite geométrico interno do bulbo, o simulador exibe o arco real até o ponto de colisão com a parede de vidro.</li>
        <li>As bobinas de Helmholtz ficam destacadas em tom lilás luminoso quando energizadas, exibindo os símbolos $\otimes$ de campo magnético entrando na tela.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas quantitativas complementares</h3>
      <p>O roteiro investigativo guiado completo (<strong>3 Etapas · 7 Atividades</strong>) está integrado diretamente dentro do simulador. Use as tarefas abaixo como apoio para cálculos no caderno e discussão em relatório:</p>
      <ol class="tarefas">
        <li><b>Ação do campo magnético.</b> Fixe $U = 300\ \text{V}$ e $r = 4{,}0\ \text{cm}$. Compare a trajetória observada para $I = 0{,}00\ \text{A}$ e ao aumentar gradualmente $I$ até $3{,}00\ \text{A}$. Identifique a força responsável pela curvatura e explique por que ela atua como força resultante centrípeta.</li>
        <li><b>Variação da tensão $U$ e conferência do raio.</b> Mantendo $I = 1{,}30\ \text{A}$ ($B = k\,I \approx 1{,}013\ \text{mT}$), escolha três valores de $U$ entre $150\ \text{V}$ e $350\ \text{V}$. Calcule no Sistema Internacional o módulo da força magnética $F_B = e\,v\,B\,\operatorname{sen}(90^\circ) = e\,v\,B$ e o raio teórico $r = \frac{1}{B}\sqrt{\frac{2\,U}{e/m_e}}$, comparando com os valores exibidos na tela.</li>
        <li><b>Coleta sistemática e linearização $U \times I^2$.</b> Com o cursor fixo em $r = 4{,}0\ \text{cm}$, registre os pares $(U, I)$ variando $U$ de $300\ \text{V}$ até $200\ \text{V}$ em passos de $10\ \text{V}$. Explique fisicamente por que a corrente $I$ diminui com $U$ e por que o gráfico $U \times I^2$ forma uma reta que passa pela origem.</li>
        <li><b>Determinação de $e/m_e$ pelo ajuste linear.</b> Leia o coeficiente angular $\alpha$ na legenda do gráfico $U \times I^2$ e calcule $e/m_e = 2\,\alpha / (r^2\,k^2)$ no Sistema Internacional ($r = 0{,}040\ \text{m}$, $k = 7{,}793 \times 10^{-4}\ \text{T/A}$). Compare com o valor documentado $1{,}76 \times 10^{11}\ \text{C/kg}$ e avalie o erro relativo.</li>
      </ol>
    `
  },

  {
    id: "filtro-wien-carga-especifica",
    titulo: "Filtro de Wien para determinar a carga específica do elétron",
    descricao: "Simulação interativa do filtro de velocidade (filtro de Wien) no tubo de Thomson: ajuste os campos elétrico e magnético cruzados para compensar a deflexão do feixe e determinar e/m.",
    categoria: "Elétron",
    tags: ["filtro de wien", "carga específica", "e/m", "thomson", "campo elétrico", "campo magnético"],
    icone: "🧲",
    cor: "#38bdf8",
    corClara: "#0284c7",
    tituloDestaque: "Filtro de Wien",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/filtro-wien/index.html",
    jogo:      "simulações e jogos/filtro-wien/jogo.html",
    teoria: String.raw`
      <h3>Objetivos do experimento</h3>
      <ul>
        <li>Estruturar e investigar um filtro de velocidade (<strong>filtro de Wien</strong>) por meio da superposição de campos elétrico e magnético na ampola de Thomson.</li>
        <li>Determinar a carga específica do elétron ($e/m$) a partir das condições de compensação entre as forças elétrica e magnética e da tensão de aceleração $U_a$.</li>
      </ul>

      <h4>1. Princípio do filtro de Wien</h4>
      <p>
        Na ampola de Thomson, os elétrons são emitidos pelo cátodo aquecido, acelerados pela tensão
        de ânodo $U_a$ e colimados por uma fenda. Ao atravessar a região onde atuam simultaneamente um
        campo elétrico $\vec E$ (entre as placas paralelas separadas por $d$) e um campo magnético
        $\vec B$ (gerado pelo par de bobinas de Helmholtz), cada elétron de carga $-e$ e velocidade
        $\vec v$ fica sujeito à força de Lorentz:
      </p>
      <div class="eq">$$ \vec F_L = -e\left(\vec E + \vec v \times \vec B\right) $$</div>
      <p>
        Quando os campos são perpendiculares entre si e ao movimento do feixe e produzem forças de
        mesmo módulo e sentidos opostos ($F_E = F_B$), a deflexão resultante se anula e o feixe segue
        em linha reta sem desvio:
      </p>
      <div class="eq">$$ e\,E = e\,v\,B \quad\Rightarrow\quad v = \frac{E}{B} $$</div>
      <p>
        Apenas os portadores com velocidade $v = E/B$ atravessam a região sem sofrer deflexão líquida.
      </p>

      <h4>2. Relação com a aceleração $U_a$ e carga específica $e/m$</h4>
      <p>
        Assumindo que os elétrons adquirem energia cinética a partir da diferença de potencial de
        aceleração $U_a$:
      </p>
      <div class="eq">$$ \frac{1}{2}\,m\,v^2 = e\,U_a \quad\Rightarrow\quad v = \sqrt{\frac{2\,e\,U_a}{m}} $$</div>
      <p>
        Substituindo $v = E/B$ na condição de equilíbrio, obtém-se a expressão para a carga específica do
        elétron:
      </p>
      <div class="eq">$$ \frac{E}{B} = \sqrt{\frac{2\,e\,U_a}{m}} \quad\Rightarrow\quad \frac{e}{m} = \frac{E^2}{2\,U_a\,B^2} $$</div>

      <h4>3. Campos elétrico e das bobinas de Helmholtz</h4>
      <p>
        O campo magnético no centro do par de bobinas de Helmholtz ($N = 320$ espiras, raio médio
        $R = 6{,}7\ \text{cm}$) é dado por:
      </p>
      <div class="eq">$$ B = \mu_0\left(\frac{4}{5}\right)^{3/2}\frac{N\,I}{R} $$</div>
      <p>
        Para o campo elétrico entre as placas separadas por $d$ sob tensão $U_p$, a simulação adota
        a <strong>situação ideal</strong> ($E = U_p / d$, sem fator de correção), garantindo
        compensação estritamente retilínea ($y = 0{,}00\ \text{cm}$ e $F_E = F_B$) quando os campos
        estão em equilíbrio.
      </p>
      <div class="destaque">
        Valor de referência (literatura): $\;e_0/m_0 = 1{,}7588\times10^{11}\ \text{C/kg}$.
      </div>

      <h4>4. Sobre esta simulação</h4>
      <ul>
        <li>A arquitetura visual mantém as duas bobinas de Helmholtz (ao fundo e na frente) com a ampola e as placas paralelas posicionadas entre elas, além de <strong>5 cartões de leitura enxutos em tempo real</strong> ($v$, $(x;\,y)$, $E$, $B$ e Trajetória).</li>
        <li>Quando a força magnética atua em sentido oposto à força elétrica (sentido <strong>Invertido ($-y$)</strong>) e iguala seu módulo ($F_E = F_B$), o feixe retoma o eixo $y = 0$ e o simulador indica a condição de compensação.</li>
        <li>No sentido <strong>Padrão ($+y$)</strong>, as forças elétrica e magnética atuam na mesma direção e se somam ($F_R = F_E + F_B$), impossibilitando a compensação; o botão de ajuste automático exibe uma explicação pedagógica do Prof. Fóton nessa situação.</li>
        <li>Se a deflexão calculada exceder $d/2$, considera-se que o feixe colide com uma das placas do capacitor.</li>
        <li>A escala vertical do desenho é ampliada em relação à horizontal para facilitar a visualização da deflexão.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas quantitativas complementares</h3>
      <p>O roteiro investigativo guiado completo (<strong>3 Etapas · 9 Atividades</strong>) está integrado diretamente dentro do simulador. Use as tarefas abaixo como apoio para cálculos no caderno e discussão em relatório:</p>
      <ol class="tarefas">
        <li><b>Compensação inicial e proporcionalidade.</b> No sentido <strong>Invertido ($-y$)</strong>, fixe $U_a = 3{,}0\ \text{kV}$ e $d = 8{,}0\ \text{cm}$. Para $U_p = 1{,}0\ \text{kV}$, encontre a corrente $I$ de compensação ($y = 0{,}00\ \text{cm}$) e verifique a proporcionalidade entre $U_p$ e $I$ repetindo o procedimento para $U_p = 2{,}0;\ 3{,}0;\ 4{,}0\ \text{kV}$.</li>
        <li><b>Inversão do sentido da corrente.</b> O que acontece se o sentido de deflexão magnética for configurado em <strong>Padrão ($+y$)</strong> (mesmo sentido da deflexão elétrica) com $I = 100;\ 250;\ 300\ \text{mA}$? Explique fisicamente com base na soma vetorial da força de Lorentz.</li>
        <li><b>Variação da tensão de aceleração $U_a$.</b> Mantendo $U_p = 2{,}0\ \text{kV}$ e $d = 8{,}0\ \text{cm}$ fixos no sentido <strong>Invertido ($-y$)</strong>, altere $U_a$ para $1{,}0;\ 2{,}0;\ 3{,}0\text{ e }4{,}0\ \text{kV}$. Por que a corrente de compensação diminui quando $U_a$ aumenta?</li>
        <li><b>Determinação de $e/m$.</b> A partir das quatro compensações obtidas na tarefa anterior ($U_a = 1{,}0\text{ a }4{,}0\ \text{kV}$), calcule $E$, $B$ e a razão $e/m = E^2 / (2\,U_a\,B^2)$ no Sistema Internacional. Compare cada resultado com $1{,}7588\times10^{11}\ \text{C/kg}$ e avalie se $e/m$ depende dos parâmetros do aparato.</li>
        <li><b>Seletividade de velocidade.</b> Por que o arranjo com campos elétrico e magnético cruzados é chamado de <em>filtro de velocidade</em> (ou filtro de Wien)? Como a condição $v = E/B$ se relaciona com a massa e a carga da partícula selecionada?</li>
      </ol>
    `
  },

  {
    id: "lei-stefan-boltzmann",
    titulo: "Lei de Stefan-Boltzmann",
    descricao: "Simulação interativa da radiação de corpo negro: meça a tensão na termopilha de Moll em função de T e de T⁴ − T₀⁴, investigue o equilíbrio radiativo e observe o efeito da janela de vidro.",
    categoria: "Radiação Térmica",
    tags: ["stefan-boltzmann", "corpo negro", "radiação térmica", "termopilha", "temperatura"],
    icone: "🔥",
    cor: "#fb923c",
    corClara: "#ea580c",
    tituloDestaque: "Stefan-Boltzmann",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/stefan-boltzmann/index.html",
    jogo:      "simulações e jogos/stefan-boltzmann/jogo.html",
    teoria: String.raw`
      <h3>Objetivos do experimento</h3>
      <ul>
        <li>Confirmar experimentalmente a <strong>Lei de Stefan-Boltzmann</strong> medindo a radiação térmica emitida por um modelo de corpo negro em função da temperatura absoluta $T$.</li>
        <li>Compreender o papel da <strong>temperatura ambiente ($T_0$)</strong>, do equilíbrio radiativo ($T = T_0$) e do fluxo líquido de energia ($T < T_0$ e $T > T_0$).</li>
        <li>Aplicar a <strong>linearização gráfica</strong> em $U \times (T^4 - T_0^4)$ para interpretar o coeficiente de determinação $R^2$ e o significado físico do coeficiente angular, além de avaliar a distorção introduzida pela janela de vidro.</li>
      </ul>

      <h4>1. Radiação térmica e o modelo de corpo negro</h4>
      <p>
        Todo corpo com temperatura acima do zero absoluto ($T > 0\ \text{K}$) emite radiação eletromagnética térmica devido à agitação dos seus átomos e moléculas. Um <strong>corpo negro</strong> é um sistema ideal que absorve toda a radiação incidente em qualquer comprimento de onda (absortividade $\alpha = 1$) e, pela Lei de Kirchhoff da radiação térmica, apresenta a maior emissividade possível ($\varepsilon = 1$) para uma dada temperatura.
      </p>
      <p>
        Integrando a distribuição espectral de Planck sobre todos os comprimentos de onda, obtém-se a <strong>Lei de Stefan-Boltzmann</strong>, que estabelece que a emitância radiante total $M$ (potência emitida por unidade de área) cresce com a quarta potência da temperatura absoluta:
      </p>
      <div class="eq">$$M = \sigma\,T^4$$</div>
      <p>
        Para um corpo real de emissividade $0 < \varepsilon < 1$, tem-se $M = \varepsilon\,\sigma\,T^4$. No laboratório, aproxima-se um corpo negro por uma <strong>cavidade aquecida com pequena abertura</strong> (um cilindro de latão selado no interior de um forno elétrico): a radiação que entra pelo orifício sofre múltiplas reflexões internas antes de escapar, fazendo com que a abertura se comporte praticamente como um emissor de corpo negro ideal ($\varepsilon \approx 1$).
      </p>
      <div class="destaque">
        Constante de Stefan-Boltzmann (literatura): $\;\sigma = 5{,}670374 \times 10^{-8}\ \text{W}\cdot\text{m}^{-2}\cdot\text{K}^{-4}\;(\approx 5{,}67 \times 10^{-8}\ \text{W}\cdot\text{m}^{-2}\cdot\text{K}^{-4})$.
      </div>

      <h4>2. Equilíbrio radiativo, temperatura ambiente ($T_0$) e emitância efetiva</h4>
      <p>
        Ao mesmo tempo em que a cavidade do forno à temperatura $T$ emite radiação térmica, ela também absorve radiação proveniente do ambiente ao redor, à temperatura $T_0$. Assim, o fluxo líquido de radiação trocado com o meio corresponde à <strong>emitância radiante efetiva</strong> $M'$:
      </p>
      <div class="eq">$$M' = \sigma\left(T^4 - T_0^4\right)$$</div>
      <p>
        Essa diferença explica três regimes físicos observáveis diretamente na simulação:
      </p>
      <ul>
        <li><strong>Emissão líquida ($T > T_0$):</strong> o forno emite mais radiação do que absorve do ambiente, gerando $M' > 0$ e tensão positiva na termopilha ($U > 0$).</li>
        <li><strong>Equilíbrio radiativo ($T = T_0$):</strong> a taxa de emissão iguala a taxa de absorção, resultando em saldo líquido nulo ($M' = 0$ e $U = 0$, com pequenas oscilações de ruído térmico em torno de zero).</li>
        <li><strong>Inversão do fluxo líquido ($T < T_0$):</strong> o sensor e o ambiente estão mais quentes do que o forno; o saldo líquido inverte de sentido e o microvoltímetro registra tensões negativas fisicamente válidas ($U < 0$).</li>
      </ul>

      <h4>3. Termopilha de Moll, microvoltímetro e linearização gráfica</h4>
      <p>
        A detecção da radiação térmica é feita com uma <strong>termopilha de Moll</strong>, constituída por um conjunto de termopares em série (efeito Seebeck). Seus pontos de medição ficam expostos à radiação vinda do forno, enquanto os pontos de comparação permanecem à temperatura ambiente $T_0$. Como a diferença de temperatura gerada nas junções é proporcional à potência radiante líquida absorvida, a tensão elétrica $U$ lida no microvoltímetro satisfaz:
      </p>
      <div class="eq">$$U = k\,M' = k\,\sigma\left(T^4 - T_0^4\right)$$</div>
      <p>
        em que $k$ é uma constante de proporcionalidade que reúne a sensibilidade da termopilha, a área da abertura e a geometria (distância e ângulo sólido) da montagem. Ao construir o gráfico linearizado de $U$ em função de $(T^4 - T_0^4)$ (com $T_0$ constante), os dados alinham-se sobre uma reta que passa pela origem:
      </p>
      <div class="eq">$$U = a\,x \qquad \text{com} \qquad x = T^4 - T_0^4 \quad\text{e}\quad a = k\,\sigma$$</div>
      <p>
        Na análise gráfica, o <strong>coeficiente de determinação ($R^2$)</strong> mede o grau de aderência dos pontos experimentais à relação linear prevista pela lei da quarta potência (quanto mais próximo de $1$, melhor o ajuste). Já o <strong>coeficiente angular ($a$)</strong> não é numericamente igual a $\sigma$, pois incorpora o fator instrumental e geométrico $k$ da bancada (além da escala de $10^{10}\ \text{K}^4$ no eixo horizontal).
      </p>

      <h4>4. Montagem experimental e cuidados de laboratório</h4>
      <ul>
        <li><strong>Forno elétrico e sonda NiCr-Ni:</strong> o forno aquece o cilindro de latão (corpo negro) até $750\ \text{K}$, enquanto o termopar NiCr-Ni conectado ao termômetro digital monitora a temperatura $T$ no interior da cavidade.</li>
        <li><strong>Tela protetora:</strong> posicionada entre o forno e o detector, possui uma abertura central alinhada ao eixo óptico que bloqueia a radiação das paredes externas do forno, garantindo que apenas a radiação vinda da cavidade atinja a termopilha.</li>
        <li><strong>Janela de vidro removível:</strong> o vidro transmite bem a luz visível, mas absorve fortemente radiação infravermelha (comprimentos de onda longos). Como a maior parte da emissão do forno entre $300\ \text{K}$ e $750\ \text{K}$ ocorre no infravermelho, manter a janela instalada atenua e distorce as medições — especialmente em temperaturas mais baixas, onde o espectro é deslocado para comprimentos de onda ainda maiores. Por isso, o roteiro experimental orienta removê-la (em particular acima de $400\ ^\circ\text{C}$).</li>
        <li><strong>Limitações no laboratório real:</strong> embora o modelo ideal seja perfeitamente reversível entre aquecimento e resfriamento, no experimento real podem surgir pequenos desvios e histerese devido a perdas por convecção, aquecimento gradual dos pontos de comparação da termopilha, correntes de ar, variações de $T_0$, calor corporal, reflexões em superfícies claras e luz externa.</li>
      </ul>

      <h4>5. Sobre esta simulação</h4>
      <ul>
        <li>O aparato reproduz a bancada óptica de laboratório (sonda NiCr-Ni, forno elétrico cilíndrico com cavidade de latão, tela protetora, termopilha de Moll, termômetro digital e microvoltímetro) operando no <strong>modelo teórico ideal</strong> da Lei de Stefan-Boltzmann, com ruído térmico realista nas leituras.</li>
        <li>A barra de <strong>intensidade relativa</strong> exibe em porcentagem a potência radiante líquida detectada em relação à referência de $750\ \text{K}$.</li>
        <li>Dois gráficos são atualizados simultaneamente em tempo real: à esquerda, a curva não linear $U \times T$; à direita, o gráfico linearizado $U \times (T^4 - T_0^4)$ com ajuste linear, inclinação $a$ e $R^2$.</li>
        <li>Você pode realizar medições pontuais (“Medir agora”), executar varreduras automáticas de aquecimento e resfriamento (registrando a cada $25\ \text{K}$), testar a janela de vidro e exportar toda a tabela de dados em CSV.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas quantitativas complementares</h3>
      <p>O roteiro investigativo guiado completo (<strong>4 Atividades · 8 Etapas</strong>) está integrado diretamente dentro do simulador com o Prof. Fóton. Use as questões abaixo como apoio para cálculos no caderno e discussão em relatório:</p>
      <ol class="tarefas">
        <li><b>Equilíbrio radiativo e inversão de fluxo.</b> Com a janela de vidro removida, ajuste $T = 300\ \text{K}$ e $T_0 = 300\ \text{K}$ e depois eleve $T_0$ para $310\ \text{K}$. Explique fisicamente por que o microvoltímetro marca zero no equilíbrio e assume valores negativos quando $T < T_0$.</li>
        <li><b>Influência da temperatura ambiente ($T_0$).</b> Fixe o forno em $T = 500\ \text{K}$ e compare a média de 5 medições com $T_0 = 280\ \text{K}$ e com $T_0 = 310\ \text{K}$. Por que a tensão medida depende de $(T^4 - T_0^4)$ e não apenas de $T^4$?</li>
        <li><b>Crescimento com a quarta potência.</b> Faça uma varredura de aquecimento até $750\ \text{K}$ e compare o acréscimo $\Delta U$ no intervalo $350\ \text{K} \to 400\ \text{K}$ com o acréscimo em $700\ \text{K} \to 750\ \text{K}$. Calcule também $M = \sigma T^4$ para $500\ \text{K}$ e $750\ \text{K}$ e compare a razão $M(750)/M(500)$ com a razão entre as tensões medidas.</li>
        <li><b>Reversibilidade e idealização experimental.</b> Execute o resfriamento de $750\ \text{K}$ até $300\ \text{K}$ e compare as séries laranja (aquecimento) e azul (resfriamento). Por que elas coincidem na simulação e o que pode quebrar essa simetria no laboratório real?</li>
        <li><b>Atenuação pela janela de vidro.</b> Em $400\ \text{K}$ e em $750\ \text{K}$, compare a média de 5 medições com a janela de vidro removida e instalada. Em qual temperatura a distorção relativa é maior e como a absorção do vidro no infravermelho explica esse resultado?</li>
        <li><b>Linearização gráfica e calibração.</b> Compare lado a lado os gráficos $U \times T$ e $U \times (T^4 - T_0^4)$ com o ajuste linear ativado. Interprete o valor de $R^2$ e explique por que o coeficiente angular $a$ não coincide numericamente com a constante $\sigma$.</li>
      </ol>
    `
  },

  {
    id: "cubo-de-leslie",
    titulo: "Confirmando as Leis da Radiação com o Cubo de Leslie",
    descricao: "Gire o Cubo de Leslie para comparar a radiação térmica emitida pelas faces preta, branca, metálica fosca e metálica polida, verificando a Lei de Kirchhoff e os corpos cinzentos.",
    categoria: "Radiação Térmica",
    tags: ["cubo de leslie", "kirchhoff", "emissividade", "corpo cinzento", "termopilha"],
    icone: "🧊",
    cor: "#fb923c",
    corClara: "#ea580c",
    tituloDestaque: "Cubo de Leslie",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/cubo-de-leslie/index.html",
    jogo:      "simulações e jogos/cubo-de-leslie/jogo.html",
    teoria: String.raw`
      <h3>Objetivos do experimento</h3>
      <ul>
        <li>Realizar medições relativas da intensidade radiante emitida pelas quatro faces do <strong>Cubo de Leslie</strong> em função da temperatura, utilizando uma termopilha de Moll.</li>
        <li>Construir o gráfico de $U$ em função de $(T^4 - T_0^4)$ para cada superfície do cubo.</li>
        <li>Confirmar a <strong>Lei da Radiação de Kirchhoff</strong> ($\varepsilon = \alpha$) e identificar as faces do cubo como <strong>corpos cinzentos</strong> na faixa de temperatura medida.</li>
      </ul>

      <h4>1. Emissividade, absorção e Lei de Kirchhoff</h4>
      <p>
        Todos os corpos acima do zero absoluto irradiam energia eletromagnética térmica, cuja intensidade depende da temperatura e das características da superfície. Segundo a <strong>Lei de Kirchhoff</strong>, a uma dada temperatura, quanto melhor um corpo absorve radiação, melhor ele a emite:
      </p>
      <div class="eq">$$\varepsilon = \alpha \qquad \text{com} \qquad \varepsilon = \frac{M}{M_B} \quad\text{e}\quad \alpha = \frac{\Phi}{\Phi_0}$$</div>
      <p>
        onde $M$ é a emitância radiante do corpo, $M_B$ é a emitância de um corpo negro ideal à mesma temperatura ($\varepsilon = \alpha = 1$), $\Phi$ é a potência absorvida e $\Phi_0$ é a potência total incidente.
      </p>

      <h4>2. Corpos cinzentos e emitância efetiva</h4>
      <p>
        Na faixa de temperatura deste experimento, cada face do Cubo de Leslie comporta-se como um <strong>corpo cinzento</strong>, apresentando distribuição espectral semelhante à de um corpo negro, porém multiplicada por uma emissividade constante $0 < \varepsilon < 1$. Considerando a absorção da radiação proveniente do ambiente à temperatura $T_0$, a emitância efetiva líquida é:
      </p>
      <div class="eq">$$M' = \varepsilon\,\sigma\left(T^4 - T_0^4\right)$$</div>
      <p>
        com $\sigma = 5{,}67 \times 10^{-8}\ \text{W}\cdot\text{m}^{-2}\cdot\text{K}^{-4}$. Como a tensão $U$ na termopilha de Moll é proporcional a $M'$, obtém-se uma relação linear de $U$ com $(T^4 - T_0^4)$ cujo coeficiente angular é diretamente proporcional à emissividade $\varepsilon$ de cada face.
      </p>

      <h4>3. O Cubo de Leslie e o comportamento no infravermelho</h4>
      <p>
        O Cubo de Leslie possui quatro faces distintas: <strong>preta</strong>, <strong>branca</strong>, <strong>metálica fosca</strong> e <strong>metálica polida</strong>. Como previsto pela Lei de Kirchhoff, a superfície metálica polida (altamente refletora) emite muito menos radiação do que a metálica fosca.
      </p>
      <div class="destaque">
        <strong>Atenção ao espectro infravermelho:</strong> as faces pintadas de <strong>preto</strong> e de <strong>branco</strong> apresentam emissividades quase idênticas neste experimento! Os termos “branco” e “preto” referem-se à região visível ($400\text{–}700\ \text{nm}$), mas entre $45\ ^\circ\text{C}$ e $85\ ^\circ\text{C}$ o pico da radiação térmica situa-se no infravermelho em torno de $7\ \mu\text{m}$, onde ambas as tintas possuem absortividade e emissividade muito próximas de $1$.
      </div>

      <h4>4. Montagem e procedimentos do roteiro</h4>
      <ul>
        <li>Centralize o Cubo de Leslie no suporte giratório mantendo a mesma distância ($s \approx 10\ \text{cm}$) entre cada face perpendicular e a termopilha de Moll (sem janela de vidro).</li>
        <li>Preencha o cubo com água quente ($85\text{–}90\ ^\circ\text{C}$) e registre a tensão $U$ ($\mu\text{V}$) e a temperatura $\vartheta$ ($^\circ\text{C}$) a cada queda de cerca de $5\ ^\circ\text{C}$ até aproximadamente $45\text{–}50\ ^\circ\text{C}$.</li>
        <li>Repita o procedimento para as quatro faces (preta, branca, metálica fosca e metálica polida) mantendo a distância $s$ fixa, e compare as retas obtidas no gráfico $U \times (T^4 - T_0^4)$.</li>
      </ul>
      <div class="destaque">
        <strong>Por que remover a janela de vidro da termopilha?</strong> Diferentemente do experimento da <strong>Lei de Stefan-Boltzmann</strong> — no qual a janela de vidro pode ser inserida justamente para demonstrar o bloqueio do infravermelho térmico —, no <strong>Cubo de Leslie</strong> a água opera entre $45\ ^\circ\text{C}$ e $85\ ^\circ\text{C}$, emitindo radiação com pico em torno de $7\ \mu\text{m}$. Como o vidro comum é praticamente opaco a esses comprimentos de onda, manter a janela instalada atenuaria quase todo o sinal termoelétrico e impediria a comparação fiel entre as quatro faces.
      </div>

      <hr class="teoria-sep">

      <h3>Tarefas do roteiro</h3>
      <ol class="tarefas">
        <li><b>Curvas das quatro faces.</b> Registre o resfriamento de $85\ ^\circ\text{C}$ até $45\ ^\circ\text{C}$ para cada uma das quatro faces mantendo $s = 10\ \text{cm}$ e compare as quatro retas no gráfico $U \times (T^4 - T_0^4)$.</li>
        <li><b>Metálica polida vs. metálica fosca.</b> Compare as inclinações obtidas para as duas faces metálicas e explique o resultado à luz da Lei de Kirchhoff ($\varepsilon = \alpha$).</li>
        <li><b>Face preta vs. face branca.</b> Explique por que as retas das superfícies preta e branca praticamente se sobrepõem, apesar de parecerem opostas na luz visível.</li>
        <li><b>Efeito da distância.</b> Mantendo temperatura e face fixas, varie a distância $s$ entre o cubo e a termopilha e verifique como a tensão $U$ responde ao afastamento.</li>
      </ol>
    `
  },
  {
    id: "gota-de-oleo-millikan",
    titulo: "Determinação da Carga Elementar pelo Método da Gota de Óleo de Millikan",
    descricao: "Borrife gotículas de óleo entre as placas de um capacitor, meça os tempos de queda e subida pela ocular micrométrica e verifique a quantização da carga elétrica (q = n·e).",
    categoria: "Física Atômica",
    tags: ["millikan", "carga elementar", "quantização", "stokes", "cunningham"],
    icone: "💧",
    cor: "#facc15",
    corClara: "#b45309",
    tituloDestaque: "Gota de Óleo de Millikan",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/gota-de-oleo-millikan/index.html",
    jogo:      "simulações e jogos/gota-de-oleo-millikan/jogo.html",
    teoria: String.raw`
      <h3>Objetivos do experimento</h3>
      <ul>
        <li>Observar o movimento de gotículas de óleo carregadas sob ação da gravidade, do empuxo, da força viscosa de Stokes e de um campo elétrico uniforme em um capacitor de placas paralelas.</li>
        <li>Determinar a carga elétrica $q$ de diversas gotículas pelos métodos de <strong>flutuação</strong> ($v_2 = 0$) e de <strong>queda/subida</strong> ($t_1$ e $t_2$).</li>
        <li>Aplicar a <strong>correção de Cunningham</strong> e verificar experimentalmente que toda carga medida é um múltiplo inteiro da carga elementar $e \approx 1{,}6022 \times 10^{-19}\ \text{C}$.</li>
      </ul>

      <h4>1. Equilíbrio de forças e Lei de Stokes</h4>
      <p>
        Entre as placas paralelas de um capacitor separadas por uma distância $d = 6{,}0\ \text{mm}$ e submetidas à tensão $U$, atua um campo elétrico uniforme $E = U/d$. Sem campo elétrico ($U = 0$), uma gotícula esférica de óleo de raio $r_0$ atinge rapidamente uma velocidade terminal de queda $v_1$, na qual a força de atrito viscoso de Stokes equilibra o peso aparente (peso menos empuxo do ar):
      </p>
      <div class="eq">$$F_1 = 6\pi\eta r_0 v_1 = \frac{4}{3}\pi r_0^3 (\rho_{\text{óleo}} - \rho_{\text{ar}})\,g \quad\Longrightarrow\quad r_0 = \sqrt{\frac{9\,\eta\,v_1}{2\,(\rho_{\text{óleo}} - \rho_{\text{ar}})\,g}}$$</div>
      <p>
        Ao aplicar a tensão $U$ de modo que a força elétrica $qE$ aponte para cima, a gotícula sobe com velocidade terminal $v_2$ (ou permanece em repouso, $v_2 = 0$, no <strong>método da flutuação</strong>). Combinando as equações de queda e subida, obtém-se a carga não corrigida $q_0$:
      </p>
      <div class="eq">$$q_0 = \frac{6\pi\eta r_0 d\,(v_1 + v_2)}{U}$$</div>

      <h4>2. Correção de Cunningham</h4>
      <p>
        Como o raio das gotículas de óleo ($\sim 0{,}5\text{–}1{,}0\ \mu\text{m}$) é comparável ao livre caminho médio das moléculas de ar à pressão atmosférica ($p = 1{,}013 \times 10^5\ \text{Pa}$), o ar não se comporta como um meio perfeitamente contínuo. A força de arrasto de Stokes deve ser corrigida pelo fator de Cunningham:
      </p>
      <div class="eq">$$F = \frac{6\pi\eta r v}{1 + \dfrac{b}{p\,r}} \qquad\Longrightarrow\qquad q = \frac{q_0}{\left(1 + \dfrac{b}{p\,r}\right)^{3/2}}$$</div>
      <p>
        Parâmetros do roteiro a $25\ ^\circ\text{C}$: $\eta = 1{,}82 \times 10^{-5}\ \text{N}\cdot\text{s/m}^2$, $\rho_{\text{óleo}} = 900\ \text{kg/m}^3$, $\rho_{\text{ar}} = 1{,}2\ \text{kg/m}^3$, $g = 9{,}8\ \text{m/s}^2$ e constante de Cunningham $b = 8{,}20 \times 10^{-3}\ \text{Pa}\cdot\text{m}$ ($6{,}17 \times 10^{-5}\ \text{m}\cdot\text{Torr}$).
      </p>

      <h4>3. Procedimentos do roteiro e imagem invertida</h4>
      <ul>
        <li><strong>Escala micrométrica:</strong> as medições de $t_1$ e $t_2$ são feitas cronometrando a travessia da gota por <strong>20 divisões</strong> da ocular, equivalentes a $1{,}00\ \text{mm}$.</li>
        <li><strong>Método da flutuação:</strong> ajuste $U$ até equilibrar uma gota ($v_2 = 0$), desligue a chave $U$ e cronometre a queda livre $t_1$ sobre 20 divisões.</li>
        <li><strong>Método da queda/subida:</strong> com a chave $U$ desligada, meça o tempo de queda $t_1$ sobre 20 divisões; em seguida, ligue $U$ (faixa típica de $400\text{–}600\ \text{V}$) e meça o tempo de subida $t_2$ no sentido oposto.</li>
      </ul>
      <div class="destaque">
        <strong>Ocular vs. câmera de vídeo:</strong> ao observar diretamente pela ocular do microscópio, a imagem é <strong>invertida</strong> (gotas em queda parecem subir na escala). No simulador, você pode alternar entre a visão pela <strong>ocular (invertida)</strong> e pela <strong>câmera (imagem direita)</strong>.
      </div>

      <hr class="teoria-sep">

      <h3>Tarefas do roteiro</h3>
      <ol class="tarefas">
        <li><b>Método da flutuação.</b> Equilibre pelo menos 5 gotículas distintas ajustando $U$ até $v_2 = 0$, desligue a chave $U$ para medir $t_1$ sobre 20 divisões ($1{,}00\ \text{mm}$) e registre $q_0$ e $q$.</li>
        <li><b>Método da queda e subida.</b> Repita o procedimento medindo $t_1$ (com $U$ desligada) e $t_2$ (com $U$ ligada entre $400\ \text{V}$ e $600\ \text{V}$) para novas gotículas.</li>
        <li><b>Efeito da correção de Cunningham.</b> Alterne a caixa “Aplicar correção de Cunningham no gráfico” e compare o alinhamento dos pontos com os múltiplos inteiros $n\cdot e$.</li>
        <li><b>Estimativa de $e$.</b> Com 10 ou mais gotículas registradas, verifique o valor médio estimado $\bar{e}$ e discuta o desvio relativo em relação a $1{,}6022 \times 10^{-19}\ \text{C}$.</li>
      </ol>
    `
  },
  {
    id: "geiger-muller-radiacao",
    titulo: "Detecção da Radiação Emitida por um Manto de Gás Radioativo",
    descricao: "Utilize o tubo Geiger-Müller nas três etapas do roteiro: taxa de contagem e radiação de fundo, proporcionalidade com a área de diafragmas de chumbo e distribuição angular de uma fonte de rádio.",
    categoria: "Física Nuclear",
    tags: ["geiger-müller", "radioatividade", "manto de gás", "tório", "distribuição angular"],
    icone: "☢️",
    cor: "#22c55e",
    corClara: "#15803d",
    tituloDestaque: "Manto de Gás Radioativo",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/geiger-muller-radiacao/index.html",
    jogo:      "simulações e jogos/geiger-muller-radiacao/jogo.html",
    teoria: String.raw`
      <h3>Objetivos do experimento</h3>
      <ul>
        <li>Detectar a radiação ionizante emitida por um <strong>manto de gás radioativo</strong> (contendo tório) utilizando um tubo contador <strong>Geiger-Müller (G-M)</strong> e verificar a proporcionalidade entre o número de pulsos $n$ e o tempo de medição $t$.</li>
        <li>Avaliar a influência da orientação da janela do tubo G-M e quantificar a <strong>radiação de fundo ($N_0$)</strong> em diferentes pontos do laboratório.</li>
        <li>Demonstrar que a intensidade detectada cresce proporcionalmente à <strong>área efetiva</strong> de diafragmas circulares de chumbo e mapear a <strong>distribuição angular</strong> da radiação emitida por uma fonte de rádio ($\text{Ra}$).</li>
      </ul>

      <h4>1. Funcionamento do tubo Geiger-Müller e estatística de contagem</h4>
      <p>
        Quando uma partícula ionizante atravessa a fina janela frontal de mica do tubo Geiger-Müller, ioniza o gás interno e desencadeia uma avalanche eletrônica que produz um pulso elétrico mensurável no contador digital. Para uma fonte de atividade constante, o número médio de pulsos $n$ acumulados durante um intervalo $t$ é proporcional ao tempo de medição:
      </p>
      <div class="eq">$$n = R\cdot t \qquad\text{com incerteza estatística de Poisson}\qquad \sigma_n = \sqrt{n}$$</div>
      <p>
        Como o decaimento radioativo é um processo aleatório, medições repetidas no mesmo intervalo de $30\ \text{s}$ apresentam flutuações naturais em torno da média. Ao girar o tubo $90^\circ$ (posição lateral), a parede metálica lateral absorve grande parte das partículas, reduzindo drasticamente a taxa registrada; removendo o manto, mede-se apenas a <strong>radiação de fundo ($N_0$)</strong>, originada por raios cósmicos e radioisótopos naturais do ambiente.
      </p>

      <h4>2. Proporcionalidade com a área efetiva (diafragmas de chumbo)</h4>
      <p>
        Envolvendo o manto de gás em uma garrafa de chumbo com uma abertura frontal limitada por diafragmas circulares intercambiáveis de diâmetro $\phi$, a área emissora efetiva é $A = \pi(\phi/2)^2$:
      </p>
      <ul>
        <li><strong>Chumbo sólido (sem diafragma):</strong> fornece a referência $N_2$ (radiação de fundo mais parcela residual que atravessa o chumbo).</li>
        <li><strong>Diafragmas de $\phi = 3{,}0\ \text{mm}$ ($A = 7{,}07\ \text{mm}^2$), $4{,}2\ \text{mm}$ ($13{,}85\ \text{mm}^2$) e $5{,}2\ \text{mm}$ ($21{,}24\ \text{mm}^2$):</strong> subtraindo $N_2$, a contagem líquida $(N_1 - N_2)$ é diretamente proporcional à área $A$.</li>
      </ul>

      <h4>3. Distribuição angular da fonte de rádio ($\text{Ra}$)</h4>
      <p>
        Posicionando um tubo contendo fonte de rádio a $1{,}5\ \text{cm}$ da janela do tubo Geiger-Müller e variando o ângulo $\theta$ entre $-90^\circ$ e $+90^\circ$, a contagem líquida $(N - N_0)$ apresenta máximo simétrico em $\theta = 0^\circ$ e decai rapidamente à medida que a fonte se afasta do eixo da janela, formando um lóbulo característico no <strong>diagrama polar</strong>.
      </p>

      <hr class="teoria-sep">

      <h3>Tarefas do roteiro</h3>
      <ol class="tarefas">
        <li><b>Parte 1 — Curva $n \times t$ e flutuações.</b> Com o tubo G-M na posição frontal a $2{,}0\ \text{cm}$ do manto, meça $n$ para $t = 30, 60, 90, 120, 150$ e $180\ \text{s}$; faça também 5 repetições de $30\ \text{s}$ e compare com a posição lateral ($90^\circ$) e com o fundo $N_0$.</li>
        <li><b>Parte 2 — Diafragmas de chumbo.</b> Meça a contagem $N_2$ com o chumbo sólido e as contagens $N_1$ para $\phi = 3{,}0$, $4{,}2$ e $5{,}2\ \text{mm}$, verificando a linearidade de $(N_1 - N_2)$ em função da área $A$.</li>
        <li><b>Parte 3 — Diagrama polar.</b> Com a fonte de rádio ($\text{Ra}$) a $1{,}5\ \text{cm}$, meça a contagem de $-90^\circ$ a $+90^\circ$ em passos de $15^\circ$ (ou $30^\circ$) e analise a simetria do diagrama polar $(N - N_0)$.</li>
        <li><b>Radiação de fundo.</b> Meça $N_0$ em diferentes locais (mesa, banco, parede e folha) na Parte 1 e discuta por que é indispensável subtrair $N_0$ das contagens experimentais.</li>
      </ol>
    `
  }
];
