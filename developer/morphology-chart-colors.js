/* Apply textbook color cues to matching, previously unstyled paradigm cells. */
(function () {
  var chartColors = __MORPHOLOGY_CHART_COLORS__;
  var cells = /(<td\b[^>]*>(?:<span class="lat">(?:<b>)?)?)([^<>]+)(<\/td>|(?:<\/b>)?<\/span>[^]*?<\/td>)/gi;
  function colorTables(markup, lesson) {
    var forms = chartColors[lesson];
    if (!forms) return markup;
    return markup.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, function (table) {
      var hits = new Set();
      var colored = table.replace(cells, function (cell, before, word, after) {
        var key = word.normalize('NFC').toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(forms, key)) return cell;
        var parts = forms[key];
        if (parts.reduce(function (sum, part) { return sum + part[1]; }, 0) !== word.length) return cell;
        hits.add(key);
        var offset = 0;
        var spans = parts.map(function (part) {
          var start = offset;
          offset += part[1];
          return '<span class="' + part[0] + '">' + word.slice(start, offset) + '</span>';
        });
        return before + '<span class="cf">' + spans.join('') + '</span>' + after;
      });
      return hits.size >= 2 ? colored : table;
    });
  }

  var renderLesson = screenLesson;
  screenLesson = function () {
    var html = renderLesson();
    return V.tab === 'text' ? colorTables(html, V.lesson) : html;
  };
  CHARTS.forEach(function (chart) {
    if (!chartColors[chart.lesson]) return;
    var renderChart = chart.html;
    chart.html = function () { return colorTables(renderChart(), chart.lesson); };
  });
})();
