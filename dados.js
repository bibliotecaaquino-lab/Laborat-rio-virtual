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
    data: "2025",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/planck/index.html",
    jogo:      "",
    teoria: `
      <h3>O efeito fotoelétrico</h3>
      <p>
        Quando luz incide sobre uma superfície metálica, elétrons podem ser
        ejetados. A física clássica previa que a energia dos elétrons deveria
        crescer com a <em>intensidade</em> da luz — mas experimentalmente o que
        se observa é que ela depende da <strong>frequência</strong>. Einstein
        (1905) explicou o resultado propondo que a luz é composta por quanta
        de energia, os <strong>fótons</strong>.
      </p>

      <h3>Equações fundamentais</h3>
      <p>A energia de cada fóton é:</p>
      <p style="text-align:center;font-size:1.15rem"><code>E = h · ν</code></p>
      <p>A equação fotoelétrica de Einstein é:</p>
      <p style="text-align:center;font-size:1.15rem"><code>e · U₀ = h · ν − Φ</code></p>
      <p>
        onde <code>U₀</code> é a tensão de corte, <code>Φ</code> é a função
        trabalho do metal, <code>ν</code> a frequência da luz e
        <code>h</code> a constante de Planck.
      </p>

      <h3>Roteiro do experimento</h3>
      <ol>
        <li>Selecione um filtro interferencial (frequência conhecida).</li>
        <li>Ajuste a tensão até a corrente fotoelétrica zerar → essa é U₀.</li>
        <li>Repita para várias frequências.</li>
        <li>
          Faça o gráfico <code>U₀ × ν</code>. O coeficiente angular da reta
          é <code>h/e</code> → dividindo pela carga do elétron obtém-se
          <code>h ≈ 6,63 × 10⁻³⁴ J·s</code>.
        </li>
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
        Na ampola de Thomson, os elétrons são emitidos por um cátodo aquecido (efeito termoelétrico),
        acelerados por uma tensão de ânodo $U_A$ e colimados por uma fenda. Em seguida atravessam uma
        região onde atuam um campo elétrico (capacitor de placas paralelas) e/ou um campo magnético
        (par de bobinas de Helmholtz). O feixe torna-se visível sobre uma tela fluorescente graduada,
        onde se leem os pares $(x,\,y)$.
      </p>

      <h4>1. Deflexão no campo elétrico</h4>
      <p>
        Entre as placas, o elétron sofre a ação da força $F = eE$. Como o campo é perpendicular à
        velocidade inicial, a trajetória é uma <strong>parábola</strong>. Combinando a cinemática com o balanço
        de energia $\tfrac12 m v^2 = eU_A$, obtém-se:
      </p>
      <div class="eq">$$ y = \frac{E}{4\,U_A}\,x^2 $$</div>
      <p>
        Devido à geometria real do tubo (campo de borda, fendas, etc.), o campo efetivo é menor que o
        valor teórico $E_{teo} = U_P/d$. O roteiro adota o fator de correção:
      </p>
      <div class="eq">$$ E_{exp} = 0{,}75 \cdot E_{teo} = 0{,}75\,\frac{U_P}{d} \quad\Rightarrow\quad
      y = 0{,}75\,\frac{U_P}{4\,U_A\,d}\,x^2 $$</div>
      <p>
        Note que $y \propto x^2$ (parábola), $y \propto U_P$ (linear na tensão das placas) e
        $y \propto 1/U_A$ (inversamente proporcional à tensão de aceleração).
      </p>

      <h4>2. Deflexão no campo magnético</h4>
      <p>
        O campo magnético gerado por um par de bobinas de Helmholtz, com o eixo perpendicular ao feixe,
        produz uma força $\vec F = -e\,\vec v \times \vec B$ perpendicular à velocidade. O módulo de
        $v$ não muda: a trajetória é um <strong>arco de circunferência</strong>.
      </p>
      <div class="eq">$$ r = \frac{m v}{e B} \qquad\text{e}\qquad \frac12 m v^2 = e U_A
      \;\Rightarrow\; r = \frac{1}{B}\sqrt{\frac{2\,m\,U_A}{e}} $$</div>
      <p>
        <strong>Observação:</strong> a equação (3) do roteiro original traz $r=\sqrt{2mU_A/(eB)}$, que é
        dimensionalmente incorreta. A forma correta — usada nesta simulação — é
        $r=\sqrt{2mU_A/(eB^2)}$, equivalente à expressão acima.
      </p>
      <p>A geometria do arco fornece a deflexão $y$ em função de $x$:</p>
      <div class="eq">$$ y = r - \sqrt{r^2 - x^2} $$</div>

      <h4>3. Campo das bobinas de Helmholtz</h4>
      <div class="eq">$$ B = \mu_0\left(\frac{4}{5}\right)^{3/2}\frac{N\,I}{R} $$</div>
      <p>
        com $N = 320$ espiras, $R = 6{,}7\ \text{cm}$ e $I$ a corrente que percorre as duas bobinas em série.
      </p>

      <h4>4. Carga específica do elétron</h4>
      <p>Conhecendo $U_A$, $B$ e o raio $r$ da trajetória circular, obtém-se:</p>
      <div class="eq">$$ \frac{e}{m} = \frac{2\,U_A}{\left(B\,r\right)^2} $$</div>
      <p>
        O raio pode ser extraído diretamente de um par medido $(x,y)$ na tela, pois a circunferência
        passa pela origem e tem centro em $(0,r)$:
      </p>
      <div class="eq">$$ r = \frac{x^2 + y^2}{2y} $$</div>
      <div class="destaque">
        Valor de referência (literatura): $\;e/m_0 = 1{,}7588\times10^{11}\ \text{C/kg}$.
      </div>

      <h4>5. Sobre esta simulação</h4>
      <ul>
        <li>Os cálculos usam as constantes físicas reais ($e$, $m_e$, $\mu_0$). Por isso os resultados são "ideais" — no laboratório real há dispersão experimental.</li>
        <li>Se a deflexão calculada exceder $d/2$, considera-se que o elétron <strong>colide com a placa</strong> do capacitor e o feixe é interrompido (isso é mostrado na animação).</li>
        <li>A escala vertical do desenho é ampliada em relação à horizontal para facilitar a visualização.</li>
        <li>As bobinas de Helmholtz aparecem sempre na montagem; quando o modo é <strong>magnético</strong>, elas são destacadas (cor sólida e brilho) indicando que estão energizadas.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas e questões para o aluno</h3>
      <ol class="tarefas">
        <li><b>Campo elétrico — dependência em x.</b> Fixe $U_A = 4{,}0$ kV e $d = 5{,}5$ cm. Registre uma série para $U_P = 2{,}0$ kV, depois $3{,}0$ kV e $5{,}0$ kV. Verifique que os pontos obedecem a $y = A\,x^2$. Determine $A$ em cada caso e compare com $A_{teo} = 0{,}75\,U_P/(4\,U_A\,d)$.</li>

        <li><b>Campo elétrico — dependência em $U_P$.</b> Com $x = 9{,}0$ cm fixo, varie $U_P$ e mostre que $y$ é proporcional a $U_P$. Faça um esboço do gráfico $y \times U_P$.</li>

        <li><b>Campo elétrico — dependência em $U_A$.</b> Mantenha $U_P = 5{,}0$ kV e varie $U_A$ entre 1 e 5 kV. O que acontece com a deflexão? Explique fisicamente por que $y \propto 1/U_A$.</li>

        <li><b>Colisão com a placa.</b> Aumente $U_P$ (ou diminua $U_A$) até o feixe atingir a placa superior. Determine, para uma dada combinação de $U_A$ e $U_P$, a posição $x$ em que ocorre a colisão. Qual é a condição matemática para que o feixe não atinja a placa?</li>

        <li><b>Campo magnético — forma da curva.</b> Ajuste $U_A = 4{,}0$ kV e registre séries para $I = 100$, $150$ e $260$ mA. Confirme que os pontos seguem $y = r - \sqrt{r^2 - x^2}$ e determine $r$ para cada corrente.</li>

        <li><b>Campo magnético — relação $r \times B$.</b> Calcule $B$ pela equação (4) para cada corrente e construa o gráfico $r \times 1/B$. Que tipo de relação você observa? Qual é o significado físico do coeficiente angular?</li>

        <li><b>Carga específica.</b> Usando a equação (5), estime $e/m$ para cada uma das três correntes da Tarefa 5. Calcule a média e compare com $1{,}7588\times10^{11}$ C/kg. Comente as possíveis fontes de erro em um experimento real (alinhamento das bobinas, campo de borda, leitura da tela, fator de correção 0,75…).</li>

        <li><b>Comparação dos dois campos.</b> Descreva a diferença qualitativa entre a trajetória no campo elétrico e no campo magnético. Por que, no caso magnético, o módulo da velocidade do elétron permanece constante?</li>

        <li><b>Inversão do sentido.</b> No laboratório real, inverter a polaridade da fonte das bobinas (ou das placas) inverte o sentido da deflexão. Explique o porquê em cada caso e discuta como isso permitiu a Thomson concluir que os raios catódicos têm carga negativa.</li>

        <li><b>Extrapolação.</b> Use a simulação para verificar a relação $y_{elétrico}/y_{magnético}$ em função dos parâmetros. Em que condições a deflexão elétrica e a magnética se cancelariam mutuamente (experimento original de Thomson)?</li>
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
    data: "2025",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/carga especifica do eletron/index.html",
    jogo:      "",
    teoria: String.raw`
      <h3>Explicação física</h3>
      <p>
        Os elétrons são emitidos por <strong>efeito termiônico</strong> pelo cátodo do tubo de feixe fino e
        acelerados por uma diferença de potencial $U$. A energia cinética adquirida é:
      </p>

      <div class="eq">$$e\,U=\frac{1}{2}m_e v^{2} \qquad (V)$$</div>

      <p>
        Ao penetrar perpendicularmente em um campo magnético homogêneo $\vec B$ (gerado pelas
        bobinas de Helmholtz), o elétron sofre a <strong>força de Lorentz</strong>:
      </p>

      <div class="eq">$$F=e\,v\,B \qquad (II)$$</div>

      <p>
        Como essa força é perpendicular à velocidade, ela atua como força centrípeta e faz o
        elétron descrever uma órbita circular de raio $r$:
      </p>

      <div class="eq">$$F=m_e\frac{v^{2}}{r} \qquad (III)\;\;\Longrightarrow\;\;
      \frac{e}{m_e}=\frac{v}{r\,B} \qquad (IV)$$</div>

      <p>Eliminando a velocidade $v$ entre (IV) e (V) obtém-se a equação central do experimento:</p>

      <div class="eq">$$\boxed{\;\frac{e}{m_e}=\frac{2\,U}{\left(r\,B\right)^{2}}\;}\qquad (VI)$$</div>

      <p>O campo magnético das bobinas de Helmholtz é proporcional à corrente $I$ que as percorre:</p>

      <div class="eq">$$B=k\,I \qquad (VII),\qquad
      k=\mu_0\left(\frac{4}{5}\right)^{3/2}\frac{n}{R} \qquad (IX)$$</div>

      <p>
        com $\mu_0=4\pi\times10^{-7}\ \mathrm{Vs/(Am)}$, $n=130$ espiras por bobina e
        $R=150\ \mathrm{mm}$. Substituindo (VII) em (VI), com $r$ constante, obtém-se uma
        <strong>reta que passa pela origem</strong> quando se traça $U$ em função de $I^{2}$:
      </p>

      <div class="eq">$$U=\frac{e}{m_e}\cdot\frac{1}{2}\,r^{2}k^{2}\,I^{2}
      =\alpha\,I^{2}\qquad (VIII)$$</div>

      <p>Portanto, medindo o coeficiente angular $\alpha$ do gráfico $U \times I^{2}$:</p>

      <div class="eq">$$\frac{e}{m_e}=\frac{2\,\alpha}{r^{2}\,k^{2}}$$</div>

      <p>
        O tubo contém hidrogênio a baixa pressão: os elétrons excitam as moléculas de gás, que
        emitem luz. Assim a trajetória fica <strong>visível indiretamente</strong> e o raio pode ser medido
        com o dispositivo de cursor.
      </p>

      <div class="destaque">
        Valor de referência (literatura): $\;e/m_e = 1{,}76\times10^{11}\ \text{C/kg}$.
      </div>

      <hr class="teoria-sep">

      <h3>Tarefas e questões para o aluno</h3>
      <ol class="tarefas">
        <li>Mantenha o raio fixo em $r=4{,}0$ cm. Varie $U$ de 300 V até 200 V em passos de 10 V e, para cada valor, ajuste a corrente $I$ até o feixe coincidir com o cursor. Registre todos os pontos e esboce o gráfico $U \times I^{2}$.</li>
        <li>O gráfico obtido é uma reta? Ela passa pela origem? O que isso significa fisicamente?</li>
        <li>Determine o coeficiente angular $\alpha$ e calcule $e/m$ usando $\dfrac{e}{m_e}=\dfrac{2\alpha}{r^{2}k^{2}}$. Compare com o valor documentado $1{,}76\times10^{11}\ \mathrm{C/kg}$ e calcule o erro relativo.</li>
        <li>Repita a análise usando o valor <strong>calibrado</strong> $k=0{,}67$ mT/A e o valor <strong>teórico</strong> $k=0{,}78$ mT/A. Qual deles fornece o resultado mais próximo do valor documentado? Por quê?</li>
        <li>O que acontece com o raio da órbita se você <strong>aumentar</strong> a corrente nas bobinas mantendo $U$ constante? E se aumentar $U$ mantendo $I$ constante? Explique usando $r=\dfrac{1}{B}\sqrt{\dfrac{2U}{e/m_e}}$.</li>
        <li>Por que é mais fácil medir a carga específica $e/m_e$ do que a massa do elétron separadamente?</li>
        <li>Se a órbita observada fosse <strong>helicoidal</strong> em vez de circular, qual seria a causa experimental provável e como corrigi-la?</li>
        <li>Estime a incerteza de sua medida: refaça uma das medições três vezes e discuta a dispersão dos valores de $e/m$ obtidos.</li>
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
        <li>Determinar a carga específica do elétron ($e/m$) a partir das condições de compensação entre as forças elétrica e magnética e da tensão de aceleração $U_A$.</li>
      </ul>

      <h4>1. Princípio do filtro de Wien</h4>
      <p>
        Na ampola de Thomson, os elétrons são emitidos pelo cátodo aquecido, acelerados pela tensão
        de ânodo $U_A$ e colimados por uma fenda. Ao atravessar a região onde atuam simultaneamente um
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

      <h4>2. Relação com a aceleração $U_A$ e carga específica $e/m$</h4>
      <p>
        Assumindo que os elétrons adquirem energia cinética a partir da diferença de potencial de
        aceleração $U_A$:
      </p>
      <div class="eq">$$ \frac{1}{2}\,m\,v^2 = e\,U_A \quad\Rightarrow\quad v = \sqrt{\frac{2\,e\,U_A}{m}} $$</div>
      <p>
        Substituindo $v = E/B$ na condição de equilíbrio, obtém-se a expressão para a carga específica do
        elétron:
      </p>
      <div class="eq">$$ \frac{E}{B} = \sqrt{\frac{2\,e\,U_A}{m}} \quad\Rightarrow\quad \frac{e}{m} = \frac{E^2}{2\,U_A\,B^2} $$</div>

      <h4>3. Campos elétrico e das bobinas de Helmholtz</h4>
      <p>
        O campo magnético no centro do par de bobinas de Helmholtz ($N = 320$ espiras, raio médio
        $R = 6{,}7\ \text{cm}$) é dado por:
      </p>
      <div class="eq">$$ B = \mu_0\left(\frac{4}{5}\right)^{3/2}\frac{N\,I}{R} $$</div>
      <p>
        Para o campo elétrico entre as placas separadas por $d$ sob tensão $U_P$, a simulação adota
        a <strong>situação ideal</strong> ($E = U_P / d$, sem fator de correção), garantindo
        compensação estritamente retilínea ($y = 0{,}00\ \text{cm}$ e $F_E = F_B$) quando os campos
        estão em equilíbrio.
      </p>
      <div class="destaque">
        Valor de referência (literatura): $\;e_0/m_0 = 1{,}7588\times10^{11}\ \text{C/kg}$.
      </div>

      <h4>4. Sobre esta simulação</h4>
      <ul>
        <li>A arquitetura visual mantém as duas bobinas de Helmholtz (ao fundo e na frente) com a ampola e as placas paralelas posicionadas entre elas.</li>
        <li>Quando a força magnética compensa exatamente a força elétrica, o feixe retoma o eixo $y = 0$ e o simulador indica a condição de compensação.</li>
        <li>Se a deflexão calculada exceder $d/2$, considera-se que o feixe colide com uma das placas do capacitor.</li>
        <li>A escala vertical do desenho é ampliada em relação à horizontal para facilitar a visualização da deflexão.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas e questões para o aluno</h3>
      <ol class="tarefas">
        <li><b>Compensação inicial.</b> Fixe $U_P = 4{,}0\ \text{kV}$, $d = 5{,}5\ \text{cm}$ e $U_A = 4{,}0\ \text{kV}$. Observe a deflexão apenas com $U_P$ ativo e, em seguida, aumente a corrente $I$ nas bobinas (ou use o ajuste de compensação) até que a deflexão na saída seja compensada.</li>
        <li><b>Inversão do sentido da corrente.</b> O que acontece se o sentido da deflexão magnética for ajustado no mesmo sentido da deflexão elétrica em vez de oposto? Explique fisicamente com base na força de Lorentz.</li>
        <li><b>Variação da tensão de aceleração $U_A$.</b> Mantendo $U_P$ e $I$ fixos após uma compensação, altere $U_A$ (por exemplo, para $3{,}0\ \text{kV}$, $4{,}0\ \text{kV}$ e $5{,}0\ \text{kV}$). Por que o feixe deixa de estar compensado quando $U_A$ muda?</li>
        <li><b>Determinação de $e/m$.</b> Para diferentes valores de $U_A$, encontre os pares $(U_P, I)$ que produzem compensação e calcule $E$, $B$ e a estimativa de $e/m$. Compare o resultado com $1{,}7588\times10^{11}\ \text{C/kg}$.</li>
        <li><b>Seletividade de velocidade.</b> Por que o arranjo com campos elétrico e magnético cruzados é chamado de <em>filtro de velocidade</em> (ou filtro de Wien)? Como ele se relaciona com a massa ou a carga de uma partícula quando $E$ e $B$ são ajustados para compensação?</li>
      </ol>
    `
  },

  {
    id: "lei-stefan-boltzmann",
    titulo: "Lei de Stefan-Boltzmann",
    descricao: "Simulação interativa da radiação de corpo negro: meça a tensão na termopilha de Moll em função de T⁴ − T₀⁴, investigue desvios sistemáticos e o efeito da janela de vidro.",
    categoria: "Radiação Térmica",
    tags: ["stefan-boltzmann", "corpo negro", "radiação térmica", "termopilha", "temperatura"],
    icone: "🔥",
    cor: "#ff9d3c",
    data: "2026",
    autor: "Lab. Estrutura da Matéria",
    simulacao: "simulações e jogos/stefan-boltzmann/index.html",
    jogo:      "",
    teoria: String.raw`
      <h3>Radiação do corpo negro</h3>
      <p>
        Todo corpo emite radiação eletromagnética térmica. Um <strong>corpo negro</strong> absorve
        completamente a radiação em todos os comprimentos de onda e possui a maior emissividade possível
        na mesma temperatura. A Lei de Stefan-Boltzmann estabelece que a emitância radiante total
        cresce com a quarta potência da temperatura absoluta:
      </p>
      <div class="eq">$$M = \sigma T^4 \qquad \sigma = 5{,}67 \times 10^{-8}\ \frac{\text{W}}{\text{m}^2\,\text{K}^4}$$</div>

      <h3>O papel da temperatura ambiente ($T_0$) e da termopilha</h3>
      <p>
        Ao mesmo tempo em que o corpo negro à temperatura $T$ emite radiação, ele também absorve
        radiação do ambiente à temperatura $T_0$. A termopilha de Moll possui pontos de medição
        expostos à radiação e pontos de comparação à temperatura ambiente, fornecendo uma medida
        relativa da <strong>emitância efetiva</strong> $M'$ (diferença líquida entre emissão e absorção):
      </p>
      <div class="eq">$$M' = \sigma\left(T^4 - T_0^4\right) \qquad \Longrightarrow \qquad U = k\,M' = k\,\sigma\left(T^4 - T_0^4\right)$$</div>
      <p>
        Quando $T = T_0$, há equilíbrio radiativo com o ambiente e $U = 0$ (perto do equilíbrio $T \approx T_0$,
        a leitura oscila em torno de zero por ruído térmico). Caso o forno esteja mais frio que o ambiente ($T < T_0$),
        a termopilha absorve mais radiação do que emite, registrando tensões $U < 0$.
        Ao plotar $U$ contra $(T^4 - T_0^4)$ (com $T_0$ constante), obtém-se uma reta cuja inclinação corresponde a
        $k\sigma \times 10^{10}\ \text{K}^4$.
      </p>

      <h3>Detalhes experimentais importantes</h3>
      <ul>
        <li>A <strong>tela</strong> do acessório de corpo negro garante que apenas a radiação do cilindro de latão seja medida, bloqueando a parede externa do forno.</li>
        <li>A <strong>janela de vidro</strong> absorve mais radiação de onda longa do que de onda curta, distorcendo a medição; por isso deve ser removida no experimento acima de 400 °C.</li>
        <li>Pequenos desvios em relação à reta ideal podem surgir por <strong>perdas por convecção e radiação</strong> para o ambiente e por possível <strong>acúmulo de calor nos pontos de comparação</strong> da termopilha em temperaturas mais altas.</li>
        <li>A medição é sensível a correntes de ar, variações de $T_0$, calor corporal, reflexões em superfícies claras e luz externa.</li>
      </ul>

      <hr class="teoria-sep">

      <h3>Tarefas e questões para o aluno</h3>
      <ol class="tarefas">
        <li>Execute a varredura de aquecimento e a de resfriamento. Compare as duas séries de pontos no gráfico. Elas coincidem? O que isso indica sobre a reprodutibilidade do experimento?</li>
        <li>Por que a tensão medida é proporcional a $(T^4 - T_0^4)$ e não simplesmente a $T^4$? O que acontece com $U$ para uma mesma temperatura do forno $T$ se a temperatura ambiente $T_0$ aumentar? O que ocorre se $T < T_0$?</li>
        <li>Observe o ajuste linear em $U \times (T^4 - T_0^4)$. Qual é o significado físico da inclinação da reta?</li>
        <li>Descreva o papel da tela do acessório de corpo negro. O que seria medido se ela não estivesse presente?</li>
        <li>Ative e desative a “Janela de vidro instalada”. Explique por que ela distorce a medição e por que o roteiro orienta removê-la em temperaturas elevadas.</li>
        <li>Calcule, usando $M = \sigma T^4$, a emitância radiante de um corpo negro a $500\ \text{K}$ e a $750\ \text{K}$. Compare a razão entre esses valores com a razão entre as tensões medidas nesses dois pontos.</li>
        <li>Marque e desmarque “Simular desvios sistemáticos (com / sem)” e observe o gráfico e a tabela. Relacione os desvios observados com perdas por convecção/radiação e aquecimento nos pontos de comparação da termopilha.</li>
      </ol>
    `
  }
];
