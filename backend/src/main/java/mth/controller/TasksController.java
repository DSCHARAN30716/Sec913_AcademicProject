package mth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.models.AssignedTask;
import mth.models.Tasks;
import mth.services.TasksService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/taskservice")
public class TasksController {

	@Autowired
	TasksService TS;
	
	@GetMapping("/list")
	public Object listTasks()
	{
		return TS.listTasks();
	}
	
	@PostMapping("/add")
	public Object addTask(@RequestBody Tasks T)
	{
		return TS.addTask(T);
	}
	
	@DeleteMapping("/delete/{id}")
	public Object deleteTask(@PathVariable Long id)
	{
		return TS.deleteTask(id);
	}

	@GetMapping("/assigned/list")
	public Object listAssignedTasks()
	{
		return TS.listAssignedTasks();
	}

	@PostMapping("/assigned/add")
	public Object addAssignedTask(@RequestBody AssignedTask task)
	{
		return TS.addAssignedTask(task);
	}

	@DeleteMapping("/assigned/delete/{id}")
	public Object deleteAssignedTask(@PathVariable Long id)
	{
		return TS.deleteAssignedTask(id);
	}
}
