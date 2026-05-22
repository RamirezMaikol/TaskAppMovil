package com.taskapp

import android.app.Dialog
import android.os.Bundle
import android.view.Window
import android.widget.Button
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.floatingactionbutton.FloatingActionButton
import com.google.android.material.textfield.TextInputEditText

class TaskActivity : AppCompatActivity() {

    private lateinit var taskAdapter: TaskAdapter
    private val taskList = mutableListOf<Task>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_task)

        // Initial sample data
        taskList.add(Task(title = "Aprender Kotlin", description = "Revisar la documentación oficial de Android."))
        taskList.add(Task(title = "Configurar Expo", description = "Asegurar que la build de React Native funcione.", isCompleted = true))

        val recyclerView = findViewById<RecyclerView>(R.id.recyclerViewTasks)
        val fabAddTask = findViewById<FloatingActionButton>(R.id.fabAddTask)

        taskAdapter = TaskAdapter(
            tasks = taskList,
            onEditClick = { task, position -> showTaskDialog(task, position) },
            onDeleteClick = { _, position ->
                taskList.removeAt(position)
                taskAdapter.notifyItemRemoved(position)
                Toast.makeText(this, "Tarea eliminada", Toast.LENGTH_SHORT).show()
            },
            onTaskStatusChanged = { task, _ ->
                val status = if (task.isCompleted) "completada" else "pendiente"
                Toast.makeText(this, "Tarea $status", Toast.LENGTH_SHORT).show()
            }
        )

        recyclerView.layoutManager = LinearLayoutManager(this)
        recyclerView.adapter = taskAdapter

        fabAddTask.setOnClickListener {
            showTaskDialog(null, -1)
        }
    }

    private fun showTaskDialog(taskToEdit: Task?, position: Int) {
        val dialog = Dialog(this)
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE)
        dialog.setContentView(R.layout.dialog_task)
        dialog.window?.setLayout(
            androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.MATCH_PARENT,
            androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.WRAP_CONTENT
        )

        val etTaskTitle = dialog.findViewById<TextInputEditText>(R.id.etTaskTitle)
        val etTaskDescription = dialog.findViewById<TextInputEditText>(R.id.etTaskDescription)
        val btnSave = dialog.findViewById<Button>(R.id.btnSave)
        val btnCancel = dialog.findViewById<Button>(R.id.btnCancel)
        val tvDialogTitle = dialog.findViewById<android.widget.TextView>(R.id.tvDialogTitle)

        if (taskToEdit != null) {
            tvDialogTitle.text = "Editar Tarea"
            etTaskTitle.setText(taskToEdit.title)
            etTaskDescription.setText(taskToEdit.description)
        } else {
            tvDialogTitle.text = "Nueva Tarea"
        }

        btnCancel.setOnClickListener {
            dialog.dismiss()
        }

        btnSave.setOnClickListener {
            val title = etTaskTitle.text.toString().trim()
            val desc = etTaskDescription.text.toString().trim()

            if (title.isEmpty()) {
                etTaskTitle.error = "El título es obligatorio"
                return@setOnClickListener
            }

            if (taskToEdit == null) {
                // Add new task
                val newTask = Task(title = title, description = desc)
                taskList.add(newTask)
                taskAdapter.notifyItemInserted(taskList.size - 1)
                Toast.makeText(this, "Tarea agregada", Toast.LENGTH_SHORT).show()
            } else {
                // Update existing
                taskToEdit.title = title
                taskToEdit.description = desc
                taskAdapter.notifyItemChanged(position)
                Toast.makeText(this, "Tarea actualizada", Toast.LENGTH_SHORT).show()
            }
            dialog.dismiss()
        }

        dialog.show()
    }
}
