// 기말고사 범위 핵심 개념 정리. 교육과정 내용을 이 사이트에서 새로 정리한 글이다.
// topics: 문제은행 검색어(같은 단원 안에서 유형 이름과 일치), labs: 실험 id
export const conceptUnits=[
 {id:'space',title:'공간도형과 공간좌표',lead:'입체 속 점·직선·평면의 관계를 보고, 좌표로 거리와 위치를 계산합니다.',sections:[
  {id:'position',title:'직선과 평면의 위치 관계',points:[
    '평면이 하나로 정해지는 조건: 한 직선 위에 있지 않은 세 점, 한 직선과 그 위에 있지 않은 한 점, 만나는 두 직선, 평행한 두 직선.',
    '두 직선: 한 점에서 만난다 · 평행하다 · 꼬인 위치에 있다(만나지도 평행하지도 않다).',
    '직선과 평면: 직선이 평면에 포함된다 · 한 점에서 만난다 · 평행하다. 두 평면: 만난다(교선) · 평행하다.',
    '꼬인 위치의 두 직선이 이루는 각은 한 직선을 평행이동해 다른 직선과 만나게 한 뒤 생기는 각(0°보다 크고 90° 이하)입니다.'],
   formulas:[],
   pitfalls:['만나지 않는 두 직선이 모두 평행한 것은 아닙니다. 공간에서는 꼬인 위치도 있어요.','꼬인 위치의 두 직선이 이루는 각이 늘 90°인 것은 아닙니다.'],
   topics:['위치 관계'],labs:['cube-section']},
  {id:'perp',title:'직선과 평면의 수직, 삼수선 정리',points:[
    '직선 l이 평면 α 위의 만나는 두 직선과 모두 수직이면 l⊥α이고, 이때 l은 α 위의 모든 직선과 수직입니다.',
    '삼수선 정리: 평면 α 밖의 점 P, α 위의 점 O, α 위의 직선 l과 l 위의 점 H에 대하여'],
   formulas:[String.raw`$\overline{PO}\perp\alpha,\ \overline{OH}\perp l\ \Rightarrow\ \overline{PH}\perp l$`,String.raw`$\overline{PO}\perp\alpha,\ \overline{PH}\perp l\ \Rightarrow\ \overline{OH}\perp l$`,String.raw`$\overline{PH}\perp l,\ \overline{OH}\perp l,\ \overline{PO}\perp\overline{OH}\ \Rightarrow\ \overline{PO}\perp\alpha$`],
   after:'두 평면이 이루는 각(이면각)은 교선 위의 한 점에서 각 평면 위에 교선과 수직으로 그은 두 반직선 사이의 각입니다.',
   pitfalls:['이면각을 잴 때 교선에 수직인 두 선분을 써야 합니다. 아무 꼭짓점의 각을 쓰면 안 돼요.','점과 직선 사이의 거리는 수선의 길이입니다. 삼수선 정리로 수선의 발부터 찾으세요.'],
   topics:['삼수선 정리'],labs:['shadow']},
  {id:'projection',title:'정사영',points:[
    '점 P에서 평면 α에 내린 수선의 발 P′을 P의 α 위로의 정사영이라 합니다. 도형의 정사영은 각 점의 정사영을 모은 것입니다.',
    '직선과 평면이 이루는 각 θ는 직선과 그 정사영이 이루는 각입니다.'],
   formulas:[String.raw`선분의 정사영: $\overline{A'B'}=\overline{AB}\cos\theta$`,String.raw`넓이의 정사영: $S'=S\cos\theta$ $\ (\theta$는 두 평면이 이루는 각$)$`],
   pitfalls:['정사영은 원래 도형보다 크지 않습니다. 그림자 넓이(햇빛에 수직인 단면이 정사영인 경우)는 S = S′ ÷ cos θ로 거꾸로 씁니다.','선분이 교선과 비스듬하면 선분 전체에 cos θ를 곱하지 않습니다. 교선에 수직인 성분만 줄어들어요.'],
   topics:['정사영'],labs:['shadow','cube-section']},
  {id:'coord',title:'공간좌표: 거리, 내분점, 무게중심',points:[
    '점 P(a, b, c)를 xy평면에 대하여 대칭이동하면 (a, b, −c), x축에 대하여 대칭이동하면 (a, −b, −c), 원점에 대하여 대칭이동하면 (−a, −b, −c)입니다.',
    'xy평면에 내린 수선의 발은 (a, b, 0)입니다. 다른 좌표평면도 같은 방법으로 해당 좌표만 0이 됩니다.'],
   formulas:[String.raw`$\overline{AB}=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}$`,String.raw`$m:n$ 내분점: $\left(\dfrac{mx_2+nx_1}{m+n},\ \dfrac{my_2+ny_1}{m+n},\ \dfrac{mz_2+nz_1}{m+n}\right)$`,String.raw`삼각형의 무게중심: $\left(\dfrac{x_1+x_2+x_3}{3},\ \dfrac{y_1+y_2+y_3}{3},\ \dfrac{z_1+z_2+z_3}{3}\right)$`,String.raw`사면체의 무게중심: 네 꼭짓점 좌표의 평균 (꼭짓점과 마주 보는 면의 무게중심을 $3:1$로 내분)`],
   pitfalls:['내분점 공식에서 m은 B(뒤 점)의 좌표에 곱합니다.','좌표평면을 한 번 거쳐 가는 최단 경로는 한 점을 그 평면에 대칭이동해 직선으로 이으세요.'],
   topics:['공간좌표','내분점'],labs:['tetra-centroid','shortest-path']},
  {id:'sphere',title:'구의 방정식',points:[
    '중심이 C(a, b, c)이고 반지름이 r인 구는 중심으로부터 거리가 r인 점 전체입니다.',
    '일반형 x² + y² + z² + Ax + By + Cz + D = 0은 완전제곱식으로 바꿔 중심과 반지름을 읽습니다(반지름의 제곱이 양수일 때만 구).'],
   formulas:[String.raw`$(x-a)^2+(y-b)^2+(z-c)^2=r^2$`,String.raw`중심과 평면 사이의 거리 $d$: $d<r$이면 단면은 반지름 $\sqrt{r^2-d^2}$인 원, $d=r$이면 접한다`,String.raw`구 밖의 점 P에서 그은 접선의 길이: $\sqrt{\overline{PC}^{\,2}-r^2}$`],
   pitfalls:['xy평면과 만나는 원은 z = 0을 대입한 식입니다. 반지름은 √(r² − c²)이에요.','좌표평면에 접하는 구는 중심 좌표의 절댓값 = r, 좌표축에 접하는 구는 중심에서 축까지의 거리 = r입니다.'],
   topics:['구의 방정식','구의 단면','구와 평면'],labs:['tangent-sphere']}
 ]},
 {id:'vectors',title:'벡터',lead:'크기와 방향을 가진 양을 계산하고, 내적으로 각과 수직을, 방정식으로 직선과 평면을 나타냅니다.',sections:[
  {id:'ops',title:'벡터의 뜻과 연산',points:[
    '크기와 방향이 모두 같으면 같은 벡터입니다(위치는 상관없음). 크기가 0인 벡터는 영벡터, 크기는 같고 방향이 반대인 벡터는 역벡터입니다.',
    '덧셈은 삼각형법(이어 붙이기) 또는 평행사변형법, 뺄셈은 시점을 맞춘 뒤 b의 끝에서 a의 끝으로 가는 벡터입니다.',
    '영벡터가 아닌 두 벡터 a, b가 평행하면 b = ka(k는 0이 아닌 실수)입니다.',
    'a, b가 영벡터가 아니고 서로 평행하지 않으면, ma + nb = m′a + n′b일 때 m = m′, n = n′입니다(계수 비교).'],
   formulas:[String.raw`$\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC},\qquad \overrightarrow{OB}-\overrightarrow{OA}=\overrightarrow{AB}$`],
   pitfalls:['뺄셈 OB − OA는 A에서 B로 가는 벡터(AB)입니다. BA와 헷갈리지 마세요.','계수 비교는 두 벡터가 평행하지 않을 때만 쓸 수 있어요.'],
   topics:['벡터 연산','벡터의 평행'],labs:['vector-ops']},
  {id:'position',title:'위치벡터와 내분점',points:[
    '점 A의 위치벡터는 원점 O를 시점으로 하는 벡터 OA = a입니다.',
    '세 점 A, B, C가 한 직선 위에 있을 조건: AC = tAB인 실수 t가 있다. 위치벡터로는 OC = (1 − t)OA + tOB, 즉 계수의 합이 1입니다.'],
   formulas:[String.raw`$m:n$ 내분점의 위치벡터: $\dfrac{m\mathbf b+n\mathbf a}{m+n}$`,String.raw`삼각형의 무게중심: $\dfrac{\mathbf a+\mathbf b+\mathbf c}{3}$`],
   pitfalls:['위치벡터를 더하기 전에 시점을 모두 같은 점으로 맞추세요.'],
   topics:['벡터 연산','벡터의 평행'],labs:['bezier','boat','relative']},
  {id:'components',title:'벡터의 성분과 크기',points:[
    '공간벡터 a = (a₁, a₂, a₃)는 세 좌표축 방향의 성분으로 나타냅니다. 두 점 A, B에 대하여 AB = (B의 좌표) − (A의 좌표)입니다.',
    '같은 방향이고 크기가 k인 벡터는 단위벡터에 k를 곱해 만듭니다.'],
   formulas:[String.raw`$|\mathbf a|=\sqrt{a_1^2+a_2^2+a_3^2}$`,String.raw`단위벡터: $\dfrac{\mathbf a}{|\mathbf a|}$`],
   pitfalls:['방향이 같으려면 양수배여야 합니다. 음수배는 반대 방향이에요.'],
   topics:['벡터의 크기'],labs:['vector-ops']},
  {id:'dot',title:'내적과 두 벡터가 이루는 각',points:[
    '두 벡터가 이루는 각 θ(0° ≤ θ ≤ 180°)는 시점을 일치시켜 잽니다.',
    '영벡터가 아닌 두 벡터가 수직이면 내적이 0입니다.',
    '|a + b|²처럼 크기의 제곱은 내적으로 전개합니다.'],
   formulas:[String.raw`$\mathbf a\cdot\mathbf b=|\mathbf a||\mathbf b|\cos\theta=a_1b_1+a_2b_2+a_3b_3$`,String.raw`$\cos\theta=\dfrac{\mathbf a\cdot\mathbf b}{|\mathbf a||\mathbf b|}$`,String.raw`$|\mathbf a+\mathbf b|^2=|\mathbf a|^2+2\,\mathbf a\cdot\mathbf b+|\mathbf b|^2$`,String.raw`$|\mathbf a+t\mathbf b|$의 최솟값: $t$에 대한 이차식으로 정리하거나 $\mathbf a+t\mathbf b\perp\mathbf b$일 때`],
   pitfalls:['삼각형의 두 변 벡터 AB, BC의 사잇각은 내각이 아니라 (180° − 내각)입니다. 시점을 맞추세요.','|a + b|²을 |a|² + |b|²로만 쓰면 내적 항이 빠집니다.'],
   topics:['내적','벡터의 각','내적과 최솟값'],labs:['similarity','vector-ops']},
  {id:'line',title:'직선의 방정식',points:[
    '점 A(x₁, y₁, z₁)를 지나고 방향벡터가 u = (u₁, u₂, u₃)인 직선 위의 점은 P = A + tu로 나타냅니다.',
    '두 직선이 이루는 각은 방향벡터가 이루는 각 중 90° 이하인 것입니다. 수직이면 방향벡터의 내적이 0, 평행하면 방향벡터가 실수배입니다.'],
   formulas:[String.raw`$\dfrac{x-x_1}{u_1}=\dfrac{y-y_1}{u_2}=\dfrac{z-z_1}{u_3}$ $\ (u_1u_2u_3\neq0)$`,String.raw`두 직선이 이루는 각: $\cos\theta=\dfrac{|\mathbf u\cdot\mathbf v|}{|\mathbf u||\mathbf v|}$`],
   pitfalls:['1 − y처럼 쓰인 식은 (y − 1)/(−1)로 바꿔 방향벡터의 부호를 확인하세요.','두 직선의 교점을 구할 때는 매개변수를 t, s처럼 다른 문자로 둡니다.'],
   topics:['직선의 방정식'],labs:['boat','line-plane']},
  {id:'plane',title:'평면의 방정식과 거리',points:[
    '점 A(x₁, y₁, z₁)를 지나고 법선벡터가 n = (a, b, c)인 평면은 AP·n = 0을 만족하는 점 P 전체입니다.',
    '두 평면이 이루는 각은 법선벡터가 이루는 각 중 90° 이하인 것이고, 평행하면 법선벡터가 실수배, 수직이면 내적이 0입니다.',
    '직선과 평면이 이루는 각 θ는 방향벡터와 법선벡터가 이루는 예각을 θ′이라 할 때 θ = 90° − θ′입니다.'],
   formulas:[String.raw`$a(x-x_1)+b(y-y_1)+c(z-z_1)=0\ \Leftrightarrow\ ax+by+cz+d=0$`,String.raw`점과 평면 사이의 거리: $\dfrac{|ax_1+by_1+cz_1+d|}{\sqrt{a^2+b^2+c^2}}$`,String.raw`직선과 평면이 이루는 각: $\sin\theta=\dfrac{|\mathbf u\cdot\mathbf n|}{|\mathbf u||\mathbf n|}$`],
   pitfalls:['직선과 평면이 만나지 않을 조건(u·n = 0)만으로는 부족합니다. 직선 위의 한 점이 평면 위에 없는지도 확인하세요.','방향벡터와 법선벡터가 이루는 각을 그대로 직선과 평면이 이루는 각으로 쓰지 않습니다.'],
   topics:['평면의 방정식','직선과 평면'],labs:['line-plane']},
  {id:'sphere-vec',title:'벡터로 나타내는 구',points:[
    '중심의 위치벡터가 c, 반지름이 r인 구는 |p − c| = r을 만족하는 점 P 전체입니다.',
    'AP · BP = 0을 만족하는 점 P 전체는 선분 AB를 지름으로 하는 구입니다(∠APB = 90°).'],
   formulas:[String.raw`$|\mathbf p-\mathbf c|=r\ \Leftrightarrow\ (\mathbf p-\mathbf c)\cdot(\mathbf p-\mathbf c)=r^2$`],
   pitfalls:['구 위의 점과 원점 사이 거리의 최솟값은 원점이 구 밖에 있을 때 OC − r입니다. 먼저 위치를 확인하세요.'],
   topics:['구의 방정식'],labs:['tangent-sphere']}
 ]}
];
