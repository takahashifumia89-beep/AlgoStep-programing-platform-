import { L } from './locale'

export const lessonDetails = [
  {
    steps: [
      L('Определи тип каждого операнда. В примерах 7 и 2 — целочисленные литералы, а 2.0 задаёт дробный операнд.', 'Identify each operand’s type. In the examples, 7 and 2 are integer literals, while 2.0 denotes a fractional operand.', 'Әр операндтың типін анықта. Мысалдардағы 7 және 2 — бүтін литералдар, ал 2.0 бөлшек операндты білдіреді.'),
      L('Вычисли 7 ÷ 2. Точный результат — 3.5. Сравни вывод двух строк и отметь, где отброшена дробная часть.', 'Compute 7 ÷ 2. The exact result is 3.5. Compare the two lines and see where the fraction was discarded.', '7 ÷ 2 амалын орында. Нақты нәтиже — 3.5. Екі жолды салыстырып, бөлшек бөлік қай жерде жоғалғанын анықта.'),
      L('Повтори расчёт для 9 ÷ 4. Для дробного результата ожидай 2.25. Проверь отдельно отрицательные числа.', 'Repeat with 9 ÷ 4. Expect 2.25 for fractional division. Check negative numbers separately.', '9 ÷ 4 үшін қайтала. Бөлшек бөлу нәтижесі 2.25 болады. Теріс сандарды бөлек тексер.'),
    ],
    trap: L('Позднее преобразование результата не восстанавливает потерянную дробь. В языках с целочисленным делением меняй тип до операции. В JavaScript деление Number уже дробное.', 'A later conversion cannot restore the lost fraction. Convert an operand before integer division. JavaScript Number division already keeps fractions.', 'Кейін түрлендіру жоғалған бөлшекті қалпына келтірмейді. Бүтін бөлуден бұрын операндты түрлендір. JavaScript Number бөлуі бөлшекті сақтайды.'),
    expected: L('Проверь себя: 9 ÷ 4 даёт 2.25 в дробной арифметике и 2 при целочисленном делении положительных чисел.', 'Check yourself: 9 ÷ 4 gives 2.25 with fractional arithmetic and 2 with integer division on positive numbers.', 'Өзіңді тексер: 9 ÷ 4 бөлшек арифметикада 2.25, оң бүтін сандарды бөлгенде 2 береді.'),
  },
  {
    steps: [
      L('Запиши правило словами: баллы от 60 включительно дают Pass. Поэтому сравнение должно быть ≥, а не >.', 'Write the rule in words: 60 and above passes. That calls for ≥ instead of >.', 'Ережені сөзбен жаз: 60 және одан жоғары ұпай өтеді. Сондықтан > емес, ≥ қажет.'),
      L('Подставь 59, 60 и 61. Получатся Retry, Pass, Pass. Эти три значения проверяют обе стороны и саму границу.', 'Try 59, 60 and 61. The outputs are Retry, Pass, Pass. This tests both sides and the boundary itself.', '59, 60 және 61 мәндерін тексер. Нәтижелер Retry, Pass, Pass. Бұл екі жақ пен шекараның өзін тексереді.'),
      L('Добавь ветку для 90 и выше перед веткой для 60. Тогда 90 попадёт в новую ветку, а 60 сохранит прежний результат.', 'Place the branch for 90 and above before the branch for 60. Then 90 reaches the new branch, and 60 keeps its previous result.', '90 және одан жоғары тармақты 60 тармағының алдына қой. Сонда 90 жаңа тармаққа түседі, ал 60 бұрынғы нәтижесін сақтайды.'),
    ],
    trap: L('Если проверить ≥60 раньше ≥90, то 90 уже пройдёт первую проверку. До ветки «отлично» выполнение не дойдёт.', 'If ≥60 is checked before ≥90, 90 matches the first branch and never reaches the excellent branch.', '≥60 тексерісі ≥90-нан бұрын болса, 90 алғашқы тармаққа түседі де, «өте жақсы» тармағына жетпейді.'),
    expected: L('После добавления новой ветки проверь 59, 60, 89 и 90. Они должны попасть соответственно в Retry, Pass, Pass и Excellent.', 'After adding the branch, test 59, 60, 89 and 90. Expect Retry, Pass, Pass and Excellent respectively.', 'Жаңа тармақтан кейін 59, 60, 89 және 90 мәндерін тексер. Нәтижелер: Retry, Pass, Pass, Excellent.'),
  },
  {
    steps: [
      L('Начни с count = 0. После каждого шага count должен содержать число подходящих элементов среди уже просмотренных.', 'Start with count = 0. After every step, count should equal the matching items seen so far.', 'count = 0 мәнінен баста. Әр қадамнан кейін count қаралған сәйкес элементтер санын сақтайды.'),
      L('Для −1 условие n ≥ 0 ложно, счётчик остаётся 0. Для 0 условие истинно: счётчик становится 1.', 'For −1, n ≥ 0 is false, so the count remains 0. For 0, it is true and the count becomes 1.', '−1 үшін n ≥ 0 жалған, санауыш 0 болып қалады. 0 үшін шарт ақиқат, санауыш 1 болады.'),
      L('Обе тройки обрабатываются отдельно. Счётчик станет 2, затем 3. Один проход занимает O(n) времени.', 'Both occurrences of 3 count separately. The counter reaches 2 and then 3. One pass takes O(n) time.', 'Екі 3 бөлек саналады. Санауыш алдымен 2, кейін 3 болады. Бір өту O(n) уақыт алады.'),
    ],
    trap: L('Положительные числа и неотрицательные — разные условия. Ноль учитывается при ≥ 0 и пропускается при > 0.', 'Positive and nonnegative are different conditions. Zero counts with ≥ 0 and is skipped with > 0.', 'Оң және теріс емес сандардың шарттары бөлек. ≥ 0 кезінде нөл саналады, > 0 кезінде саналмайды.'),
    expected: L('Для условия > 0 проверь [-1, 0, 3, 3] → 2, [0, -1] → 0 и [] → 0.', 'For > 0, check [-1, 0, 3, 3] → 2, [0, -1] → 0 and [] → 0.', '> 0 шарты үшін [-1, 0, 3, 3] → 2, [0, -1] → 0 және [] → 0 нәтижелерін тексер.'),
  },
  {
    steps: [
      L('Проследи вызов с аргументом 4. Параметр получает 4, тело умножает его на 2.', 'Trace a call with argument 4. The parameter receives 4 and the body doubles it.', '4 аргументімен шақыруды талда. Параметр 4 алады, дене оны екі еселейді.'),
      L('Результат 8 возвращается вызывающему коду. Его можно сохранить или подставить в следующее вычисление.', 'The result, 8, goes back to the caller. Store it or use it in another calculation.', '8 нәтижесі шақырған кодқа қайтады. Оны сақта немесе келесі есепте қолдан.'),
    ],
    trap:L('Печать показывает значение на экране. Возврат передаёт его другому коду.', 'Printing displays a value. Returning passes it to other code.', 'Басып шығару мәнді көрсетеді. Қайтару оны басқа кодқа береді.'),
    expected:L('Для −3, 0 и 4 ожидай −6, 0 и 8.', 'For −3, 0 and 4 expect −6, 0 and 8.', '−3, 0 және 4 үшін −6, 0 және 8 шығады.'),
  },
  {
    steps: [
      L('Выбери данные: code, Mix и пустая строка. Это три разных случая для преобразования.', 'Try code, Mix and the empty string. They exercise three different cases.', 'code, Mix және бос жолды тексер. Бұл үш бөлек жағдай.'),
      L('Проверь, меняется ли исходная строка. Во многих языках операция возвращает новое значение.', 'Check whether the original changes. In many languages the operation returns a new value.', 'Бастапқы жол өзгере ме, тексер. Көп тілде амал жаңа мән қайтарады.'),
    ],
    trap:L('Преобразование ASCII-символов в цикле может не обработать Unicode. Для многоязычного текста используй подходящую библиотеку.', 'A loop over ASCII characters may mishandle Unicode. Use a suitable library for multilingual text.', 'ASCII бойынша цикл Unicode-ты дұрыс өңдемеуі мүмкін. Көптілді мәтінге тиісті кітапхана қолдан.'),
    expected:L('Ожидай CODE, MIX и пустую строку.', 'Expect CODE, MIX and the empty string.', 'CODE, MIX және бос жол шығады.'),
  },
] as const
