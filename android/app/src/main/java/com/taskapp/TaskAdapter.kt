package com.taskapp

import android.graphics.Paint
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.CheckBox
import android.widget.ImageButton
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView

class TaskAdapter(
    private var tasks: MutableList<Task>,
    private val onEditClick: (Task, Int) -> Unit,
    private val onDeleteClick: (Task, Int) -> Unit,
    private val onTaskStatusChanged: (Task, Int) -> Unit
) : RecyclerView.Adapter<TaskAdapter.TaskViewHolder>() {

    class TaskViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val cbComplete: CheckBox = view.findViewById(R.id.cbComplete)
        val tvTaskTitle: TextView = view.findViewById(R.id.tvTaskTitle)
        val tvTaskDescription: TextView = view.findViewById(R.id.tvTaskDescription)
        val btnEdit: ImageButton = view.findViewById(R.id.btnEdit)
        val btnDelete: ImageButton = view.findViewById(R.id.btnDelete)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TaskViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_task, parent, false)
        return TaskViewHolder(view)
    }

    override fun onBindViewHolder(holder: TaskViewHolder, position: Int) {
        val task = tasks[position]
        
        // Remove listener temporarily to avoid triggering it when setting state
        holder.cbComplete.setOnCheckedChangeListener(null)
        
        holder.tvTaskTitle.text = task.title
        holder.tvTaskDescription.text = task.description
        holder.cbComplete.isChecked = task.isCompleted

        // Strike through text if completed
        if (task.isCompleted) {
            holder.tvTaskTitle.paintFlags = holder.tvTaskTitle.paintFlags or Paint.STRIKE_THRU_TEXT_FLAG
        } else {
            holder.tvTaskTitle.paintFlags = holder.tvTaskTitle.paintFlags and Paint.STRIKE_THRU_TEXT_FLAG.inv()
        }

        holder.cbComplete.setOnCheckedChangeListener { _, isChecked ->
            task.isCompleted = isChecked
            onTaskStatusChanged(task, position)
            notifyItemChanged(position)
        }

        holder.btnEdit.setOnClickListener {
            onEditClick(task, position)
        }

        holder.btnDelete.setOnClickListener {
            onDeleteClick(task, position)
        }
    }

    override fun getItemCount() = tasks.size
    
    fun updateTasks(newTasks: MutableList<Task>) {
        tasks = newTasks
        notifyDataSetChanged()
    }
}
