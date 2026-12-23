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
    cor: "#38bdf8",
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
    cor: "#a78bfa",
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
    cor: "#ff4d4d",
    data: "2025",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/michelson/index.html",
    jogo:      "",
    teoria: `
      <h3>Princípio do Interferômetro de Michelson</h3>
      <p>
        O interferômetro de Michelson é um dispositivo óptico de divisão de amplitude que opera com luz coerente
        (laser He-Ne de comprimento de onda <code>λ = 632,8 nm</code>). O feixe emitido incide em um
        <strong>divisor de feixe</strong> a 45°, que separa a onda luminosa em dois feixes: um transmitido
        em direção ao espelho plano móvel <code>M₁</code> e outro refletido para o espelho fixo <code>M₂</code>.
      </p>

      <h3>Diferença de caminho óptico e franjas de interferência</h3>
      <p>
        Após refletirem nos espelhos, os feixes retornam ao divisor e se recombinam em direção à tela translúcida.
        Quando o espelho móvel é deslocado por uma distância <code>Δs</code>, o caminho óptico ida-e-volta varia
        em <code>2·Δs</code>. Cada deslocamento de <code>λ/2</code> faz com que exatamente um máximo de intensidade
        (franja brilhante) passe pelo ponto fixo de referência:
      </p>
      <p style="text-align:center;font-size:1.15rem"><code>Z · λ = 2 · Δs  ⟹  λ = 2 · Δs / Z</code></p>
      <p>
        Com a engrenagem redutora acoplada ao micrômetro, cada volta completa (<code>N = 1</code>) avança
        <code>Δs = 5,0 μm</code>.
      </p>

      <h3>Roteiro do experimento</h3>
      <ol>
        <li>Gire a engrenagem redutora por <code>N = 1</code>, <code>N = 2</code> e <code>N = 3</code> voltas completas.</li>
        <li>Registre o número de máximos contados (<code>Z</code>) no ponto de referência da tela.</li>
        <li>Calcule <code>λ = 2·Δs / Z</code> e compare com o valor de referência (<code>632,8 nm</code>).</li>
        <li>Explore o efeito do desalinhamento angular (<code>θ</code>), da lente divergente e da vibração mecânica.</li>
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
    cor: "#4ec9f0",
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
    cor: "#0ea5e9",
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
    cor: "#ff9d3c",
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
  }
];
