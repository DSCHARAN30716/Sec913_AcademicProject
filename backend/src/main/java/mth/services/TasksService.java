package mth.services;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import mth.models.AssignedTask;
import mth.models.Tasks;
import mth.repository.AssignedTaskRepository;
import mth.repository.TasksRepository;

@Service
public class TasksService {
	
	@Autowired
	TasksRepository TR;

	@Autowired
	AssignedTaskRepository ATR;
	
	public Object listTasks()
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			response.put("code", 200);
			response.put("tasks", TR.findAll());
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public Object addTask(Tasks T)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			TR.save(T);
			response.put("code", 200);
			response.put("message", "Task saved.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public Object deleteTask(Long id)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			if(!TR.existsById(id))
			{
				response.put("code", 404);
				response.put("message", "Task not found.");
				return response;
			}
			TR.deleteById(id);
			response.put("code", 200);
			response.put("message", "Task deleted.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object listAssignedTasks()
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			response.put("code", 200);
			response.put("assignedTasks", ATR.findAll());
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object addAssignedTask(AssignedTask task)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			AssignedTask savedTask = ATR.save(task);
			response.put("code", 200);
			response.put("message", "Assigned task saved.");
			response.put("assignedTask", savedTask);
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object deleteAssignedTask(Long id)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			if(!ATR.existsById(id))
			{
				response.put("code", 404);
				response.put("message", "Assigned task not found.");
				return response;
			}
			ATR.deleteById(id);
			response.put("code", 200);
			response.put("message", "Assigned task deleted.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}
