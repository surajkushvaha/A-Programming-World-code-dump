using Microsoft.EntityFrameworkCore;

namespace ProjectK.Models
{
    public class ProjectKContext : DbContext
    {
        public ProjectKContext(DbContextOptions<ProjectKContext> options)
            : base(options)
        {
        }

        public DbSet<EntitySystem> EntitySystems { get; set; }
        public DbSet<Permissions> Permissions { get; set; }
        public DbSet<Roles> Roles { get; set; }
        public DbSet<SharedAccess> SharedAccesses { get; set; }
        public DbSet<UserRoles> UserRoles { get; set; }
        public DbSet<Users> Users { get; set; }
        
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);


            modelBuilder.Entity<UserRoles>()
                .HasKey(ur => new { ur.UserId, ur.RoleId });

            modelBuilder.Entity<UserRoles>()
                .HasOne(ur => ur.User)
                .WithMany(u => u.UserRoles)
                .HasForeignKey(ur => ur.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<UserRoles>()
                .HasOne(ur => ur.Role)
                .WithMany(r => r.UserRoles)
                .HasForeignKey(ur => ur.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Users>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Users>()
                .HasIndex(u => u.Username)
                .IsUnique();

            modelBuilder.Entity<SharedAccess>()
                .Property(sa => sa.EntityId)
                .HasMaxLength(450);

            modelBuilder.Entity<SharedAccess>()
                .Property(sa => sa.UserId)
                .HasMaxLength(450);

            modelBuilder.Entity<SharedAccess>()
                .Property(sa => sa.RoleId)
                .HasMaxLength(450);

            modelBuilder.Entity<SharedAccess>()
                .HasOne(sa => sa.Entity)
                .WithMany(es => es.SharedAccesses)
                .HasForeignKey(sa => sa.EntityId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<SharedAccess>()
                .HasOne(sa => sa.User)
                .WithMany(u => u.SharedAccesses)
                .HasForeignKey(sa => sa.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<SharedAccess>()
                .HasOne(sa => sa.Role)
                .WithMany(r => r.SharedAccesses)
                .HasForeignKey(sa => sa.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<SharedAccess>()
                .HasKey(sa => new { sa.EntityId, sa.UserId, sa.RoleId });
        }
    }
}
