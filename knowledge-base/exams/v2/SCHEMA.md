# Esquema v2 de finales (transcripción con visión)

Un archivo por final: `knowledge-base/exams/v2/<source_id>.json`. Solo se transcribe el enunciado. **No se resuelve nada.**

```json
{
  "exam_id": "src-...",              // = source_id, igual al nombre del archivo
  "source_file": "Final 2022-12-06.pdf",
  "date": "2022-12-06",              // ISO; la fecha impresa en el PDF manda sobre el nombre del archivo
  "date_status": "confirmed_in_document | from_filename | unknown",
  "date_note": "",                   // si el PDF y el nombre discrepan, explicarlo acá
  "duration_minutes": 90,            // null si no figura
  "instructions": "texto de consigna general de cada sección, si hay",
  "questions": [
    {
      "qid": "src-...:T1",           // T<n> = teoría, E<n> = ejercicio, X<n> = otra cosa. Único en el examen.
      "section": "theory | exercise | other",
      "number": 1,
      "pages": [1],
      "type": "true_false | multiple_choice | open_theory | exercise | code",
      "statement": "enunciado completo, literal; tablas en Markdown",
      "parts": [{"label": "a", "statement": "..."}],   // incisos de ejercicios; [] si no hay
      "data": {},                    // datos numéricos estructurados si los hay (matrices, tiempos, direcciones, quantum...)
      "has_figure": false,           // true si hay diagrama/código/imagen que no se pudo pasar a texto
      "figure_note": "",             // describir brevemente la figura si has_figure
      "confidence": "high | medium | low",
      "notes": ""                    // celdas ilegibles, texto cortado, etc.
    }
  ]
}
```

Reglas:
- Transcribir literal, con las mismas palabras y numeración del PDF. No corregir, completar ni parafrasear.
- Las preguntas de teoría y los ejercicios tienen numeración independiente (1..5 y 1..2): por eso el `qid` lleva prefijo `T`/`E`. Así no hay colisiones.
- Tablas: Markdown celda por celda. Celda ilegible → `?` y `confidence` en `medium` o `low`, con nota.
- Si una fórmula, código o diagrama no se puede pasar a texto: `has_figure: true` y describir en `figure_note`.
- No se agregan preguntas que no estén en el PDF, ni se omiten.
