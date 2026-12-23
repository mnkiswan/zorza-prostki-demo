export const stops=[
 ['Piekarnia','Sklep codziennie 6:00–21:00','87 611 21 17','Ełcka 1','Od 1990 roku w naszej rodzinnej piekarni wyrasta chleb na naturalnym zakwasie. Po ciepłe bułki i rogaliki można wpaść już o szóstej rano.','Zadzwoń do piekarni','Chleb na zakwasie|Bułki i rogaliki|Wyroby cukiernicze','Dłonie piekarza formujące bochenek'],
 ['Restauracja','Codziennie 10:00–20:00','514 507 514','Ełcka 1','Gdy w lesie pojawiają się kurki, podajemy je w śmietanie z ziołowymi grzankami albo do pstrąga w prażonych migdałach. Przy telefonie chętnie opowiemy, co dziś w kuchni.','Zamów na wynos','Zestawy śniadaniowe|Krem z cukinii|Pstrąg w migdałach|Gorące maliny z lodami','Kurki na grzance z koperkiem'],
 ['Noclegi','Rezerwacje i meldunek 9:00–21:00','501 087 523','15-go Lipca 2','Na noc można zostać w jednym z 20 pokoi lub wybrać jeden z czterech domków. A rano po drodze do piekarni zajrzeć do restauracji na śniadanie.','Zarezerwuj telefonicznie','Pokój dla 1–3 lub 5 osób · 110–400 zł|Domek dla 2 lub 3 osób · 180 zł|Domek dla 4 osób · 240 zł|Za dobę, bez śniadania. Potwierdź cenę przy rezerwacji.','Poranne światło na poduszce']
]
export const tel=(n:string)=>'tel:+48'+n.replaceAll(' ','')

export const preview=import.meta.env.ZORZA_PREVIEW==='yes'
export const titles=preview?[
 ['Na zakwasie','Własnymi rękami','Prosto z pieca','Rogalik na rano','Bułki na drogę'],
 ['Wejście do restauracji','Sala przy ogrodzie','Stół przy oknie','Kawa po obiedzie','Kącik wypoczynkowy'],
 ['W ogrodzie','Wnętrze pensjonatu','Pokój gościnny','Łazienka z wanną','Przy łóżku']
]:[
 ['Na zakwasie','Własnymi rękami','Prosto z pieca','Rogalik na rano','Bułki na drogę'],
 ['Stół przy oknie','Kurki na grzance','Krem z cukinii','Pstrąg w migdałach','Maliny z lodami'],
 ['Cztery domki','Klucz do pokoju','Dwadzieścia pokoi','Do poduszki','Kawa o poranku']
]
export const url=(name:string)=> (preview?'/preview/':'/')+name.toLowerCase()+'/'
