-- SQL: keywords, identifiers, strings, numbers, comments, and operators.
SELECT item.id, item.label, COUNT(*) AS total
FROM preview_items AS item
WHERE item.enabled = TRUE
  AND item.label LIKE 'Zunda%'
  AND item.score >= 4.5
GROUP BY item.id, item.label
ORDER BY total DESC;
